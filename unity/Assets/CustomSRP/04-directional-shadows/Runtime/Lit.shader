Shader "Custom SRP/04 Lit"
{
    Properties
    {
        [ToggleOff(_RECEIVE_SHADOWS_OFF)] _ReceiveShadows ("Receive shadows", Float) = 1
        [KeywordEnum(On, Clip, Dither, Off)] _Shadows ("Shadows", Float) = 0
        _BaseColor ("Color", Color) = (1,1,1,1)
        _BaseMap ("Texture", 2D) = "white" {}
        [Toggle(_CLIPPING)] _Clipping ("Alpha clipping", Float) = 0
        _Metallic ("Metallic", Range(0,1)) = 0
        _Smoothness ("Smoothness", Range(0,1)) = 0.5
        [Toggle(_PREMULTIPLY_ALPHA)] _PremultiplyAlpha ("Premultiply alpha", Float) = 0
        _Cutoff ("Alpha cutoff", Range(0,1)) = 0.5
        [Enum(UnityEngine.Rendering.BlendMode)] _SrcBlend ("Source blend", Float) = 1
        [Enum(UnityEngine.Rendering.BlendMode)] _DstBlend ("Destination blend", Float) = 0
        [Toggle] _ZWrite ("Write depth", Float) = 1
    }
    SubShader
    {
        Tags { "RenderType"="Opaque" }
        Pass
        {
            Tags { "LightMode"="CustomLit" }
            Blend [_SrcBlend] [_DstBlend]
            ZWrite [_ZWrite]
            HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex Vertex
            #pragma fragment Fragment
            #pragma multi_compile_instancing
            #pragma shader_feature_local _CLIPPING
            #pragma shader_feature_local _RECEIVE_SHADOWS_OFF
            #pragma shader_feature_local _PREMULTIPLY_ALPHA
            #include "Packages/com.unity.render-pipelines.core/ShaderLibrary/Common.hlsl"
            CBUFFER_START(UnityPerDraw)
                float4x4 unity_ObjectToWorld;
                float4x4 unity_WorldToObject;
                float4 unity_LODFade;
                float4 unity_WorldTransformParams;
            CBUFFER_END
            float4x4 unity_MatrixVP;
            float3 _WorldSpaceCameraPos;
            int _DirectionalLightCount;
            float4 _DirectionalLightColors[4];
            float4 _DirectionalLightDirections[4];
            #define UNITY_MATRIX_M unity_ObjectToWorld
            #define UNITY_MATRIX_I_M unity_WorldToObject
            #include "Packages/com.unity.render-pipelines.core/ShaderLibrary/UnityInstancing.hlsl"
            TEXTURE2D(_BaseMap);
            SAMPLER(sampler_BaseMap);
            UNITY_INSTANCING_BUFFER_START(UnityPerMaterial)
                UNITY_DEFINE_INSTANCED_PROP(float4, _BaseColor)
                UNITY_DEFINE_INSTANCED_PROP(float4, _BaseMap_ST)
                UNITY_DEFINE_INSTANCED_PROP(float, _Cutoff)
                UNITY_DEFINE_INSTANCED_PROP(float, _Metallic)
                UNITY_DEFINE_INSTANCED_PROP(float, _Smoothness)
            UNITY_INSTANCING_BUFFER_END(UnityPerMaterial)
            struct Attributes {
                float3 positionOS : POSITION;
                float3 normalOS : NORMAL;
                float2 uv : TEXCOORD0;
                UNITY_VERTEX_INPUT_INSTANCE_ID
            };
            struct Varyings {
                float4 positionCS : SV_POSITION;
                float3 positionWS : TEXCOORD1;
                float3 normalWS : TEXCOORD2;
                float2 uv : TEXCOORD0;
                UNITY_VERTEX_INPUT_INSTANCE_ID
            };
            Varyings Vertex(Attributes input)
            {
                UNITY_SETUP_INSTANCE_ID(input);
                Varyings output;
                UNITY_TRANSFER_INSTANCE_ID(input, output);
                output.positionWS = mul(UNITY_MATRIX_M, float4(input.positionOS, 1)).xyz;
                output.positionCS = mul(unity_MatrixVP, float4(output.positionWS, 1));
                output.normalWS = mul(input.normalOS, (float3x3)UNITY_MATRIX_I_M);
                float4 st = UNITY_ACCESS_INSTANCED_PROP(UnityPerMaterial, _BaseMap_ST);
                output.uv = input.uv * st.xy + st.zw;
                return output;
            }
            #include "Shadows.hlsl"
            float Square(float value) { return value * value; }
            float4 Fragment(Varyings input) : SV_TARGET
            {
                UNITY_SETUP_INSTANCE_ID(input);
                float4 color = SAMPLE_TEXTURE2D(_BaseMap, sampler_BaseMap, input.uv) *
                    UNITY_ACCESS_INSTANCED_PROP(UnityPerMaterial, _BaseColor);
                #if defined(_CLIPPING)
                    clip(color.a - UNITY_ACCESS_INSTANCED_PROP(UnityPerMaterial, _Cutoff));
                #endif
                float metallic = UNITY_ACCESS_INSTANCED_PROP(UnityPerMaterial, _Metallic);
                float smoothness = UNITY_ACCESS_INSTANCED_PROP(UnityPerMaterial, _Smoothness);
                float3 diffuse = color.rgb * (0.96 * (1.0 - metallic));
                float3 specular = lerp(0.04.xxx, color.rgb, metallic);
                #if defined(_PREMULTIPLY_ALPHA)
                    diffuse *= color.a;
                #endif
                float roughness = Square(1.0 - smoothness);
                float roughness2 = Square(max(roughness, 0.0078125));
                float3 normal = normalize(input.normalWS);
                float3 view = normalize(_WorldSpaceCameraPos - input.positionWS);
                float3 result = 0;
                for (int i = 0; i < _DirectionalLightCount; i++)
                {
                    float3 light = _DirectionalLightDirections[i].xyz;
                    float3 halfVector = SafeNormalize(light + view);
                    float nh2 = Square(saturate(dot(normal, halfVector)));
                    float lh2 = Square(saturate(dot(light, halfVector)));
                    float d2 = Square(nh2 * (roughness2 - 1.0) + 1.00001);
                    float strength = roughness2 / (d2 * max(0.1, lh2) * (roughness * 4.0 + 2.0));
                    result += DirectionalShadow(input.positionWS, normal, input.positionCS.xy, i) * saturate(dot(normal, light)) * _DirectionalLightColors[i].rgb *
                        (diffuse + specular * strength);
                }
                return float4(result, color.a);
            }
            ENDHLSL
        }
        Pass
        {
            Name "ShadowCaster"
            Tags { "LightMode"="ShadowCaster" }
            ColorMask 0
            ZWrite On
            HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex ShadowVertex
            #pragma fragment ShadowFragment
            #pragma multi_compile_instancing
            #pragma shader_feature_local _SHADOWS_CLIP _SHADOWS_DITHER
            #include "ShadowCasterPass.hlsl"
            ENDHLSL
        }
    }
    CustomEditor "CSharpLearn.CustomSRP.DirectionalShadows.Editor.CustomShaderGUI"
}
