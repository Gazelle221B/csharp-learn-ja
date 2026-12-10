// Adapted from Jasper Flick, Catlike Coding Rendering 2. Code license: MIT-0.
Shader "Custom/Rendering/02 My First Shader"
{
    Properties
    {
        _Tint ("Tint", Color) = (1, 1, 1, 1)
        _MainTex ("Texture", 2D) = "white" {}
        [KeywordEnum(Texture, UV, LocalPos)] _DebugMode ("Debug Mode", Float) = 0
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
            #pragma shader_feature_local _DEBUGMODE_TEXTURE _DEBUGMODE_UV _DEBUGMODE_LOCALPOS

            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"

            TEXTURE2D(_MainTex);
            SAMPLER(sampler_MainTex);

            // マテリアルごとの値は、この定数バッファーにまとめます。
            CBUFFER_START(UnityPerMaterial)
                half4 _Tint;
                float4 _MainTex_ST;
                float _DebugMode;
            CBUFFER_END

            struct VertexData
            {
                float4 position : POSITION;
                float2 uv : TEXCOORD0;
            };

            struct Interpolators
            {
                float4 position : SV_POSITION;
                float2 uv : TEXCOORD0;
                float3 localPosition : TEXCOORD1;
            };

            Interpolators MyVertexProgram(VertexData v)
            {
                Interpolators i;
                i.localPosition = v.position.xyz;
                i.position = TransformObjectToHClip(v.position.xyz);
                // uv * _MainTex_ST.xy + _MainTex_ST.zw（Tiling と Offset）
                i.uv = TRANSFORM_TEX(v.uv, _MainTex);
                return i;
            }

            half4 MyFragmentProgram(Interpolators i) : SV_TARGET
            {
                #if defined(_DEBUGMODE_LOCALPOS)
                    // -0.5〜0.5 の位置を 0〜1 の色にずらします。
                    return half4(saturate(i.localPosition + 0.5), 1);
                #elif defined(_DEBUGMODE_UV)
                    return half4(frac(i.uv), 0, 1);
                #else
                    return SAMPLE_TEXTURE2D(_MainTex, sampler_MainTex, i.uv) * _Tint;
                #endif
            }
            ENDHLSL
        }
    }
}
