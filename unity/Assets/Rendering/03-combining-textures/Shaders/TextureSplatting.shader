// Adapted from Jasper Flick, Catlike Coding Rendering 3. Code license: MIT-0.
Shader "Custom/Rendering/03 Texture Splatting"
{
    Properties
    {
        // Tiling と Offset は 4 枚の模様の画像に効きます。Splat Map 自体は繰り返しません。
        _MainTex ("Splat Map", 2D) = "white" {}
        [NoScaleOffset] _Texture1 ("Texture 1", 2D) = "white" {}
        [NoScaleOffset] _Texture2 ("Texture 2", 2D) = "white" {}
        [NoScaleOffset] _Texture3 ("Texture 3", 2D) = "white" {}
        [NoScaleOffset] _Texture4 ("Texture 4", 2D) = "white" {}
    }

    SubShader
    {
        Tags { "RenderPipeline" = "UniversalPipeline" "RenderType" = "Opaque" "Queue" = "Geometry" }

        Pass
        {
            Name "UniversalForward"
            Tags { "LightMode" = "UniversalForward" }

            HLSLPROGRAM
            #pragma vertex MyVertexProgram
            #pragma fragment MyFragmentProgram

            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"

            TEXTURE2D(_MainTex);
            SAMPLER(sampler_MainTex);
            TEXTURE2D(_Texture1);
            SAMPLER(sampler_Texture1);
            TEXTURE2D(_Texture2);
            SAMPLER(sampler_Texture2);
            TEXTURE2D(_Texture3);
            SAMPLER(sampler_Texture3);
            TEXTURE2D(_Texture4);
            SAMPLER(sampler_Texture4);

            CBUFFER_START(UnityPerMaterial)
                float4 _MainTex_ST;
            CBUFFER_END

            struct VertexData
            {
                float4 position : POSITION;
                float2 uv : TEXCOORD0;
            };

            struct Interpolators
            {
                float4 position : SV_POSITION;
                float2 uv : TEXCOORD0;      // 繰り返す模様の UV
                float2 uvSplat : TEXCOORD1; // Splat Map の UV（繰り返さない）
            };

            Interpolators MyVertexProgram(VertexData v)
            {
                Interpolators i;
                i.position = TransformObjectToHClip(v.position.xyz);
                i.uv = TRANSFORM_TEX(v.uv, _MainTex);
                i.uvSplat = v.uv;
                return i;
            }

            half4 MyFragmentProgram(Interpolators i) : SV_TARGET
            {
                half4 splat = SAMPLE_TEXTURE2D(_MainTex, sampler_MainTex, i.uvSplat);
                // R・G・B が 1〜3 枚目の割合、残り 1 − R − G − B が 4 枚目の割合です。
                half4 weights = half4(splat.r, splat.g, splat.b, saturate(1 - splat.r - splat.g - splat.b));
                // R + G + B が 1 を超えた画素でも、割合の合計が 1 になるようにそろえます。
                weights /= max(weights.r + weights.g + weights.b + weights.a, 1e-4);
                return
                    SAMPLE_TEXTURE2D(_Texture1, sampler_Texture1, i.uv) * weights.r +
                    SAMPLE_TEXTURE2D(_Texture2, sampler_Texture2, i.uv) * weights.g +
                    SAMPLE_TEXTURE2D(_Texture3, sampler_Texture3, i.uv) * weights.b +
                    SAMPLE_TEXTURE2D(_Texture4, sampler_Texture4, i.uv) * weights.a;
            }
            ENDHLSL
        }
    }
}
