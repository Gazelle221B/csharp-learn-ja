// Adapted from Jasper Flick, Catlike Coding Advanced Rendering 6 (FXAA). Code license: MIT-0.
// 出来上がった絵だけを見て、縁のギザギザをなめらかにする（FXAA）ためのシェーダーです。
// FxaaEffectFeature が、画面いっぱいの三角形を1つ描いて使います。読む画像は _BlitTexture（原文の _MainTex）です。
Shader "Hidden/AdvancedRendering/06 FXAA"
{
    HLSLINCLUDE
        #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
        // 明るさ（Luminance）と、Linear と Gamma の目盛りを直す関数（LinearToSRGB・SRGBToLinear）です。
        #include "Packages/com.unity.render-pipelines.core/ShaderLibrary/Color.hlsl"
        // 画面いっぱいの三角形を描く頂点のプログラム（Vert）と、_BlitTexture・_BlitTexture_TexelSize です。
        #include "Packages/com.unity.render-pipelines.core/Runtime/Utilities/Blit.hlsl"

        float _ContrastThreshold, _RelativeThreshold, _SubpixelBlending, _DebugView;

        // ミップマップを使わず、決まった大きさの画像を読みます（原文の tex2Dlod と同じ）。
        // 間の位置を読むと、まわりの画素を混ぜた色が返ります（Bilinear）。縁を探すときも混ぜるときも、これを使います。
        float4 Sample(float2 uv)
        {
            return SAMPLE_TEXTURE2D_X_LOD(_BlitTexture, sampler_LinearClamp, uv, 0);
        }

        float SampleLuminance(float2 uv)
        {
            #if defined(LUMINANCE_GREEN)
                return Sample(uv).g;
            #else
                return Sample(uv).a;
            #endif
        }

        float SampleLuminance(float2 uv, float uOffset, float vOffset)
        {
            uv += _BlitTexture_TexelSize.xy * float2(uOffset, vOffset);
            return SampleLuminance(uv);
        }

        // 真ん中 m と、上 n（北）・右 e（東）・下 s（南）・左 w（西）、斜めの4つの明るさです。
        struct LuminanceData
        {
            float m, n, e, s, w;
            float ne, nw, se, sw;
            float highest, lowest, contrast;
        };

        LuminanceData SampleLuminanceNeighborhood(float2 uv)
        {
            LuminanceData l;
            l.m = SampleLuminance(uv);
            l.n = SampleLuminance(uv, 0, 1);
            l.e = SampleLuminance(uv, 1, 0);
            l.s = SampleLuminance(uv, 0, -1);
            l.w = SampleLuminance(uv, -1, 0);
            l.ne = SampleLuminance(uv, 1, 1);
            l.nw = SampleLuminance(uv, -1, 1);
            l.se = SampleLuminance(uv, 1, -1);
            l.sw = SampleLuminance(uv, -1, -1);
            // 明るさの差は、真ん中と上下左右の5つの、一番明るい値と一番暗い値の差です。
            l.highest = max(max(max(max(l.n, l.e), l.s), l.w), l.m);
            l.lowest = min(min(min(min(l.n, l.e), l.s), l.w), l.m);
            l.contrast = l.highest - l.lowest;
            return l;
        }

        // 差が小さい画素は飛ばします。境目は、決まった値と、一番明るい値に割合を掛けた値の、大きいほうです。
        bool ShouldSkipPixel(LuminanceData l)
        {
            float threshold = max(_ContrastThreshold, _RelativeThreshold * l.highest);
            return l.contrast < threshold;
        }

        // 近所の平均（上下左右は重み 2、斜めは重み 1、合計 12）と真ん中の差から、混ぜる量を求めます。
        float DeterminePixelBlendFactor(LuminanceData l)
        {
            float filter = 2 * (l.n + l.e + l.s + l.w);
            filter += l.ne + l.nw + l.se + l.sw;
            filter *= 1.0 / 12;
            filter = abs(filter - l.m);
            filter = saturate(filter / l.contrast);
            float blendFactor = smoothstep(0, 1, filter);
            return blendFactor * blendFactor * _SubpixelBlending;
        }

        struct EdgeData
        {
            bool isHorizontal;
            float pixelStep;
            float oppositeLuminance, gradient;
        };

        EdgeData DetermineEdge(LuminanceData l)
        {
            EdgeData e;
            // 横の縁なら、上下の明るさが違います。真ん中の列を 2 倍の重みにして、3 列分を足します。
            float horizontal =
                abs(l.n + l.s - 2 * l.m) * 2 +
                abs(l.ne + l.se - 2 * l.e) +
                abs(l.nw + l.sw - 2 * l.w);
            float vertical =
                abs(l.e + l.w - 2 * l.m) * 2 +
                abs(l.ne + l.nw - 2 * l.n) +
                abs(l.se + l.sw - 2 * l.s);
            e.isHorizontal = horizontal >= vertical;

            // 縁の向こう側は、真ん中との差が大きいほうの隣です。
            float pLuminance = e.isHorizontal ? l.n : l.e;
            float nLuminance = e.isHorizontal ? l.s : l.w;
            float pGradient = abs(pLuminance - l.m);
            float nGradient = abs(nLuminance - l.m);

            e.pixelStep = e.isHorizontal ? _BlitTexture_TexelSize.y : _BlitTexture_TexelSize.x;
            if (pGradient < nGradient)
            {
                e.pixelStep = -e.pixelStep;
                e.oppositeLuminance = nLuminance;
                e.gradient = nGradient;
            }
            else
            {
                e.oppositeLuminance = pLuminance;
                e.gradient = pGradient;
            }
            return e;
        }

        // 縁に沿って端を探す歩幅です。最後まで端が見つからなければ、EDGE_GUESS 画素先にあると見積もります。
        #if defined(LOW_QUALITY)
            #define EDGE_STEP_COUNT 4
            #define EDGE_STEPS 1, 1.5, 2, 4
            #define EDGE_GUESS 12
        #else
            #define EDGE_STEP_COUNT 10
            #define EDGE_STEPS 1, 1.5, 2, 2, 2, 2, 2, 2, 2, 4
            #define EDGE_GUESS 8
        #endif

        static const float edgeSteps[EDGE_STEP_COUNT] = { EDGE_STEPS };

        float DetermineEdgeBlendFactor(LuminanceData l, EdgeData e, float2 uv)
        {
            // 真ん中の画素と、縁の向こう側の画素の、ちょうど間から探し始めます。
            float2 uvEdge = uv;
            float2 edgeStep;
            if (e.isHorizontal)
            {
                uvEdge.y += e.pixelStep * 0.5;
                edgeStep = float2(_BlitTexture_TexelSize.x, 0);
            }
            else
            {
                uvEdge.x += e.pixelStep * 0.5;
                edgeStep = float2(0, _BlitTexture_TexelSize.y);
            }

            // 間の位置の明るさは、2つの画素の平均です。そこから差の 4 分の 1 以上離れたら、縁の端です。
            float edgeLuminance = (l.m + e.oppositeLuminance) * 0.5;
            float gradientThreshold = e.gradient * 0.25;

            float2 puv = uvEdge + edgeStep * edgeSteps[0];
            float pLuminanceDelta = SampleLuminance(puv) - edgeLuminance;
            bool pAtEnd = abs(pLuminanceDelta) >= gradientThreshold;

            UNITY_UNROLL
            for (int i = 1; i < EDGE_STEP_COUNT && !pAtEnd; i++)
            {
                puv += edgeStep * edgeSteps[i];
                pLuminanceDelta = SampleLuminance(puv) - edgeLuminance;
                pAtEnd = abs(pLuminanceDelta) >= gradientThreshold;
            }
            if (!pAtEnd)
            {
                puv += edgeStep * EDGE_GUESS;
            }

            float2 nuv = uvEdge - edgeStep * edgeSteps[0];
            float nLuminanceDelta = SampleLuminance(nuv) - edgeLuminance;
            bool nAtEnd = abs(nLuminanceDelta) >= gradientThreshold;

            UNITY_UNROLL
            for (int j = 1; j < EDGE_STEP_COUNT && !nAtEnd; j++)
            {
                nuv -= edgeStep * edgeSteps[j];
                nLuminanceDelta = SampleLuminance(nuv) - edgeLuminance;
                nAtEnd = abs(nLuminanceDelta) >= gradientThreshold;
            }
            if (!nAtEnd)
            {
                nuv -= edgeStep * EDGE_GUESS;
            }

            float pDistance, nDistance;
            if (e.isHorizontal)
            {
                pDistance = puv.x - uv.x;
                nDistance = uv.x - nuv.x;
            }
            else
            {
                pDistance = puv.y - uv.y;
                nDistance = uv.y - nuv.y;
            }

            float shortestDistance;
            bool deltaSign;
            if (pDistance <= nDistance)
            {
                shortestDistance = pDistance;
                deltaSign = pLuminanceDelta >= 0;
            }
            else
            {
                shortestDistance = nDistance;
                deltaSign = nLuminanceDelta >= 0;
            }

            // 近い端で、真ん中と同じ側へ明るさが変わっているなら、この画素は縁の反対側です。混ぜません。
            if (deltaSign == (l.m - edgeLuminance >= 0))
            {
                return 0;
            }
            // 端に近いほど大きく、両端のまん中では 0 です。
            return 0.5 - shortestDistance / (pDistance + nDistance);
        }

        // 確かめるための表示（_DebugView）では、色の代わりに途中の値を返し、Gamma の目盛りの変換もしません。
        float4 ApplyFXAA(float2 uv, out bool debug)
        {
            debug = _DebugView > 0.5;
            LuminanceData l = SampleLuminanceNeighborhood(uv);
            if (ShouldSkipPixel(l))
            {
                return debug ? float4(0, 0, 0, 1) : Sample(uv);
            }

            float pixelBlend = DeterminePixelBlendFactor(l);
            EdgeData e = DetermineEdge(l);
            float edgeBlend = DetermineEdgeBlendFactor(l, e, uv);
            float finalBlend = max(pixelBlend, edgeBlend);

            if (debug)
            {
                if (_DebugView < 1.5) return float4(1, 1, 1, 1);
                if (_DebugView < 2.5) return e.isHorizontal ? float4(1, 0.55, 0.1, 1) : float4(0.1, 0.75, 1, 1);
                return float4(finalBlend.xxx, 1);
            }

            // 縁を横切る向きへ、混ぜる量の分だけずらして読みます。間を読むので、隣の画素と混ざった色になります。
            if (e.isHorizontal)
            {
                uv.y += e.pixelStep * finalBlend;
            }
            else
            {
                uv.x += e.pixelStep * finalBlend;
            }
            return float4(Sample(uv).rgb, l.m);
        }
    ENDHLSL

    SubShader
    {
        Tags { "RenderPipeline" = "UniversalPipeline" }
        Cull Off
        ZTest Always
        ZWrite Off

        // 0：色を 0〜1 に止め、明るさを求めて α に入れます。
        Pass
        {
            Name "Luminance"
            HLSLPROGRAM
            #pragma vertex Vert
            #pragma fragment FragLuminance
            #pragma multi_compile_local_fragment _ GAMMA_BLENDING
            half4 FragLuminance(Varyings input) : SV_Target
            {
                float4 color = Sample(input.texcoord);
                // FXAA は 0〜1 の明るさを前提にします。1 より明るい色が、混ぜたときに隣へはみ出さないように、色も止めます。
                color.rgb = saturate(color.rgb);
                #if defined(GAMMA_BLENDING)
                    // 明るさを求める前に、色を Gamma の目盛りに直します。混ぜるのも、この目盛りのままです。
                    color.rgb = LinearToSRGB(color.rgb);
                #endif
                color.a = Luminance(color.rgb);
                return color;
            }
            ENDHLSL
        }

        // 1：FXAA です。
        Pass
        {
            Name "FXAA"
            HLSLPROGRAM
            #pragma vertex Vert
            #pragma fragment FragFxaa
            #pragma multi_compile_local_fragment _ LUMINANCE_GREEN
            #pragma multi_compile_local_fragment _ LOW_QUALITY
            #pragma multi_compile_local_fragment _ GAMMA_BLENDING
            half4 FragFxaa(Varyings input) : SV_Target
            {
                bool debug;
                float4 color = ApplyFXAA(input.texcoord, debug);
                if (debug) return color;
                #if defined(GAMMA_BLENDING)
                    // 混ぜ終えたら、URP が続けて使う Linear の目盛りへ戻します。
                    color.rgb = SRGBToLinear(color.rgb);
                #endif
                // α には不透明（1）を入れます。URP は画面へ書き出すとき、α を透明さとして使うことがあるからです。
                return half4(color.rgb, 1);
            }
            ENDHLSL
        }
    }
}
