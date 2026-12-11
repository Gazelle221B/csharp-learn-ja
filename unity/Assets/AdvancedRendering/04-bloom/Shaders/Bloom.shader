// Adapted from Jasper Flick, Catlike Coding Advanced Rendering 4 (Bloom). Code license: MIT-0.
// 明るい所を周りににじませる（Bloom）ためのシェーダーです。BloomEffectFeature が、画面いっぱいの三角形を1つ描いて使います。
// どのパスも、読む画像は _BlitTexture（URP の Blit.hlsl が用意する名前）です。原文の _MainTex に当たります。
Shader "Hidden/AdvancedRendering/04 Bloom"
{
    HLSLINCLUDE
        #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
        // 画面いっぱいの三角形を描く頂点のプログラム（Vert）と、_BlitTexture・_BlitTexture_TexelSize です。
        #include "Packages/com.unity.render-pipelines.core/Runtime/Utilities/Blit.hlsl"

        // x：しきい値、y：しきい値 − knee、z：2 × knee、w：0.25 ÷ knee（原文と同じ並び）
        half4 _Filter;
        half _Intensity;

        half3 SampleSource(float2 uv)
        {
            // 画像の外を読んだら、端の色を使います（Clamp）。間の位置は、まわりの4画素を混ぜて読みます（Bilinear）。
            return SAMPLE_TEXTURE2D_X_LOD(_BlitTexture, sampler_LinearClamp, uv, 0).rgb;
        }

        // 斜め4か所を読んで平均します。_BlitTexture_TexelSize.xy は、読む画像の1画素の大きさ（1 ÷ 幅, 1 ÷ 高さ）です。
        // delta 1 なら、4か所はそれぞれ 2 × 2 画素のまん中なので、4 × 4 画素の平均になります。
        half3 SampleBox(float2 uv, float delta)
        {
            float4 o = _BlitTexture_TexelSize.xyxy * float2(-delta, delta).xxyy;
            half3 s = SampleSource(uv + o.xy) + SampleSource(uv + o.zy) + SampleSource(uv + o.xw) + SampleSource(uv + o.zw);
            return s * 0.25;
        }

        // しきい値より明るい分だけを残します。knee（やわらかさ）が 0 より大きいと、しきい値の手前から少しずつ残ります。
        half3 Prefilter(half3 c)
        {
            half brightness = max(c.r, max(c.g, c.b));
            half soft = brightness - _Filter.y;
            soft = clamp(soft, 0, _Filter.z);
            soft = soft * soft * _Filter.w;
            half contribution = max(soft, brightness - _Filter.x);
            contribution /= max(brightness, 0.00001);
            return c * contribution;
        }
    ENDHLSL

    SubShader
    {
        Tags { "RenderPipeline" = "UniversalPipeline" }
        Cull Off
        ZTest Always
        ZWrite Off

        // 0：最初に半分へ縮めるとき。しきい値で明るい所だけを残します。
        Pass
        {
            Name "Box Down Prefilter"
            HLSLPROGRAM
            #pragma vertex Vert
            #pragma fragment Frag
            half4 Frag(Varyings input) : SV_Target
            {
                return half4(Prefilter(SampleBox(input.texcoord, 1)), 1);
            }
            ENDHLSL
        }

        // 1：さらに半分へ縮めるとき。
        Pass
        {
            Name "Box Down"
            HLSLPROGRAM
            #pragma vertex Vert
            #pragma fragment Frag
            half4 Frag(Varyings input) : SV_Target
            {
                return half4(SampleBox(input.texcoord, 1), 1);
            }
            ENDHLSL
        }

        // 2：倍へ広げるとき。描き先には、縮めたときの絵が残っています。そこへ足し算で重ねます。
        Pass
        {
            Name "Box Up"
            Blend One One
            HLSLPROGRAM
            #pragma vertex Vert
            #pragma fragment Frag
            half4 Frag(Varyings input) : SV_Target
            {
                return half4(SampleBox(input.texcoord, 0.5), 1);
            }
            ENDHLSL
        }

        // 3：にじみを、カメラの色の画像へ足し算で重ねます（原文は元の絵 _SourceTex を読んで足していました）。
        Pass
        {
            Name "Apply Bloom"
            Blend One One
            HLSLPROGRAM
            #pragma vertex Vert
            #pragma fragment Frag
            half4 Frag(Varyings input) : SV_Target
            {
                return half4(_Intensity * SampleBox(input.texcoord, 0.5), 0);
            }
            ENDHLSL
        }

        // 4：にじみだけを見ます（Debug）。カメラの色の画像を上書きします。
        Pass
        {
            Name "Debug Bloom"
            HLSLPROGRAM
            #pragma vertex Vert
            #pragma fragment Frag
            half4 Frag(Varyings input) : SV_Target
            {
                return half4(_Intensity * SampleBox(input.texcoord, 0.5), 1);
            }
            ENDHLSL
        }
    }
}
