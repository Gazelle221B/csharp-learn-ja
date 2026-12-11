// Adapted from Jasper Flick, Catlike Coding Advanced Rendering 5 (Depth of Field). Code license: MIT-0.
// ピントの合った距離から外れた所をぼかす（Depth of Field）ためのシェーダーです。
// DepthOfFieldEffectFeature が、画面いっぱいの三角形を1つ描いて使います。読む画像の _BlitTexture は、原文の _MainTex に当たります。
Shader "Hidden/AdvancedRendering/05 Depth Of Field"
{
    HLSLINCLUDE
        #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
        // 画面いっぱいの三角形を描く頂点のプログラム（Vert）と、_BlitTexture・_BlitTexture_TexelSize です。
        #include "Packages/com.unity.render-pipelines.core/Runtime/Utilities/Blit.hlsl"
        // _CameraDepthTexture（カメラから見た深度の画像）の宣言と、画素の番号で読む LoadSceneDepth です。
        #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/DeclareDepthTexture.hlsl"

        // 円盤の上に並べた点の数は、小さい並びで 16、中くらいの並びで 22 です。C# が作って渡します。
        #define MAX_BOKEH_SAMPLES 22

        TEXTURE2D_X(_CoCTex);
        TEXTURE2D_X(_DoFTex);
        float _BokehRadius, _FocusDistance, _FocusRange;
        float4 _BokehKernel[MAX_BOKEH_SAMPLES];
        float _BokehSampleCount;

        half4 SampleSource(float2 uv)
        {
            return SAMPLE_TEXTURE2D_X_LOD(_BlitTexture, sampler_LinearClamp, uv, 0);
        }

        half SampleCoC(float2 uv)
        {
            return SAMPLE_TEXTURE2D_X_LOD(_CoCTex, sampler_LinearClamp, uv, 0).r;
        }

        // 点が、いま描いている画素まで届くかどうかの重みです。届く半径（CoC）が点までの距離より 2 画素以上大きければ 1、
        // 距離以下なら 0、その間はなめらかに変えます。
        half Weigh(half coc, half radius)
        {
            return saturate((coc - radius + 2) / 2);
        }

        // とても明るい色ほど軽くします。明るい1画素だけが大きなボケになるのを抑えます。
        half Weigh(half3 c)
        {
            return 1 / (1 + max(max(c.r, c.g), c.b));
        }
    ENDHLSL

    SubShader
    {
        Tags { "RenderPipeline" = "UniversalPipeline" }
        Cull Off
        ZTest Always
        ZWrite Off

        // 0：深度から CoC（ぼけの半径）を求めます。ピントより奥は正、手前は負で、−1〜1 に止めてから画素の数に直します。
        Pass
        {
            Name "Circle Of Confusion"
            HLSLPROGRAM
            #pragma vertex Vert
            #pragma fragment Frag
            half Frag(Varyings input) : SV_Target
            {
                // CoC の画像は深度の画像と同じ大きさなので、画素の番号でそのまま読みます。
                float depth = LoadSceneDepth(uint2(input.positionCS.xy));
                // 0〜1 の深度の値を、カメラからの奥行き（ワールドの長さ）に直します。遠近のあるカメラのための式です。
                depth = LinearEyeDepth(depth, _ZBufferParams);
                float coc = (depth - _FocusDistance) / _FocusRange;
                coc = clamp(coc, -1, 1) * _BokehRadius;
                return coc;
            }
            ENDHLSL
        }

        // 1：半分の大きさへ縮めます。色は明るさで重みを付けて混ぜ、CoC は4つのうち絶対値の一番大きいものを α に入れます。
        Pass
        {
            Name "Prefilter"
            HLSLPROGRAM
            #pragma vertex Vert
            #pragma fragment Frag
            half4 Frag(Varyings input) : SV_Target
            {
                float4 o = _BlitTexture_TexelSize.xyxy * float2(-0.5, 0.5).xxyy;
                half3 s0 = SampleSource(input.texcoord + o.xy).rgb;
                half3 s1 = SampleSource(input.texcoord + o.zy).rgb;
                half3 s2 = SampleSource(input.texcoord + o.xw).rgb;
                half3 s3 = SampleSource(input.texcoord + o.zw).rgb;
                half w0 = Weigh(s0), w1 = Weigh(s1), w2 = Weigh(s2), w3 = Weigh(s3);
                half3 color = s0 * w0 + s1 * w1 + s2 * w2 + s3 * w3;
                color /= max(w0 + w1 + w2 + w3, 0.00001);

                half coc0 = SampleCoC(input.texcoord + o.xy);
                half coc1 = SampleCoC(input.texcoord + o.zy);
                half coc2 = SampleCoC(input.texcoord + o.xw);
                half coc3 = SampleCoC(input.texcoord + o.zw);
                half cocMin = min(min(min(coc0, coc1), coc2), coc3);
                half cocMax = max(max(max(coc0, coc1), coc2), coc3);
                half coc = cocMax >= -cocMin ? cocMax : cocMin;
                return half4(color, coc);
            }
            ENDHLSL
        }

        // 2：円盤の上に並べた点を読み、奥のぼけ（背景）と手前のぼけ（前景）を別々に集めてから混ぜます。
        Pass
        {
            Name "Bokeh"
            HLSLPROGRAM
            #pragma vertex Vert
            #pragma fragment Frag
            half4 Frag(Varyings input) : SV_Target
            {
                half coc = SampleSource(input.texcoord).a;
                half3 bgColor = 0, fgColor = 0;
                half bgWeight = 0, fgWeight = 0;
                int count = (int)_BokehSampleCount;
                for (int k = 0; k < count; k++)
                {
                    float2 o = _BokehKernel[k].xy * _BokehRadius;
                    half radius = length(o);
                    o *= _BlitTexture_TexelSize.xy;
                    half4 s = SampleSource(input.texcoord + o);

                    // 奥：点の CoC が正で、しかも自分の CoC を超えない分だけ（奥のぼけは、手前のくっきりした物に重ならない）。
                    half bgw = Weigh(max(0, min(s.a, coc)), radius);
                    bgColor += s.rgb * bgw;
                    bgWeight += bgw;

                    // 手前：点の CoC が負なら、その大きさで届きます（手前のぼけは、奥の物の上にも広がる）。
                    half fgw = Weigh(-s.a, radius);
                    fgColor += s.rgb * fgw;
                    fgWeight += fgw;
                }
                bgColor *= 1 / (bgWeight + (bgWeight == 0));
                fgColor *= 1 / (fgWeight + (fgWeight == 0));
                half bgfg = min(1, fgWeight * PI / count);
                half3 color = lerp(bgColor, fgColor, bgfg);
                return half4(color, bgfg);
            }
            ENDHLSL
        }

        // 3：ぼかした絵を、斜め4か所（半画素ずつ）の平均でもう一度ならします（3 × 3 のテント形の重み）。
        Pass
        {
            Name "Postfilter"
            HLSLPROGRAM
            #pragma vertex Vert
            #pragma fragment Frag
            half4 Frag(Varyings input) : SV_Target
            {
                float4 o = _BlitTexture_TexelSize.xyxy * float2(-0.5, 0.5).xxyy;
                half4 s = SampleSource(input.texcoord + o.xy) + SampleSource(input.texcoord + o.zy)
                    + SampleSource(input.texcoord + o.xw) + SampleSource(input.texcoord + o.zw);
                return s * 0.25;
            }
            ENDHLSL
        }

        // 4：元の絵と、ぼかした絵を混ぜます。CoC が小さい所は元の絵、手前のぼけ（dof.a）がかかる所はぼかした絵です。
        Pass
        {
            Name "Combine"
            HLSLPROGRAM
            #pragma vertex Vert
            #pragma fragment Frag
            half4 Frag(Varyings input) : SV_Target
            {
                half4 source = SampleSource(input.texcoord);
                half coc = SampleCoC(input.texcoord);
                half4 dof = SAMPLE_TEXTURE2D_X_LOD(_DoFTex, sampler_LinearClamp, input.texcoord, 0);
                half dofStrength = smoothstep(0.1, 1, abs(coc));
                half3 color = lerp(source.rgb, dof.rgb, dofStrength + dof.a - dofStrength * dof.a);
                return half4(color, source.a);
            }
            ENDHLSL
        }

        // 5：CoC を色で見ます（原文の「CoC を見る」段）。奥は白（正）、手前は赤（負）で、明るいほどぼけが大きい所です。
        Pass
        {
            Name "Show CoC"
            HLSLPROGRAM
            #pragma vertex Vert
            #pragma fragment Frag
            half4 Frag(Varyings input) : SV_Target
            {
                half coc = SampleCoC(input.texcoord) / max(_BokehRadius, 0.0001);
                return coc < 0 ? half4(-coc, 0, 0, 1) : half4(coc, coc, coc, 1);
            }
            ENDHLSL
        }
    }
}
