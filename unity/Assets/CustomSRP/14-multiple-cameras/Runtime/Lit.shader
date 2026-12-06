Shader "Custom SRP/14 Lit"
{
    Properties
    {
        [ToggleOff(_RECEIVE_SHADOWS_OFF)] _ReceiveShadows ("Receive shadows", Float) = 1
        [KeywordEnum(On, Clip, Dither, Off)] _Shadows ("Shadows", Float) = 0
        _BaseColor ("Color", Color) = (1,1,1,1)
        [NoScaleOffset] _EmissionMap ("Emission map", 2D) = "white" {}
        [HDR] _EmissionColor ("Emission", Color) = (0,0,0,0)
        _BaseMap ("Texture", 2D) = "white" {}
        [HideInInspector] _MainTex ("Lightmapper texture", 2D) = "white" {}
        [HideInInspector] _Color ("Lightmapper color", Color) = (1,1,1,1)
        [Toggle(_CLIPPING)] _Clipping ("Alpha clipping", Float) = 0
        [Toggle(_MASK_MAP)] _MaskMapToggle ("Mask map", Float) = 0
        [NoScaleOffset] _MaskMap ("Mask (metallic, occlusion, detail, smoothness)", 2D) = "white" {}
        _Occlusion ("Occlusion strength", Range(0,1)) = 1
        [Toggle(_DETAIL_MAP)] _DetailMapToggle ("Detail maps", Float) = 0
        _DetailMap ("Detail (albedo R, smoothness B)", 2D) = "linearGrey" {}
        _DetailAlbedo ("Detail albedo", Range(0,1)) = 1
        _DetailSmoothness ("Detail smoothness", Range(0,1)) = 1
        [Toggle(_NORMAL_MAP)] _NormalMapToggle ("Normal map", Float) = 0
        [NoScaleOffset] _NormalMap ("Normals", 2D) = "bump" {}
        _NormalScale ("Normal scale", Range(0,1)) = 1
        [NoScaleOffset] _DetailNormalMap ("Detail normals", 2D) = "bump" {}
        _DetailNormalScale ("Detail normal scale", Range(0,1)) = 1
        _Metallic ("Metallic", Range(0,1)) = 0
        _Smoothness ("Smoothness", Range(0,1)) = 0.5
        _Fresnel ("Fresnel", Range(0,1)) = 1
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
            Blend [_SrcBlend] [_DstBlend], One OneMinusSrcAlpha
            ZWrite [_ZWrite]
            HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex Vertex
            #pragma fragment Fragment
            #pragma multi_compile_instancing
            #pragma instancing_options lodfade renderinglayer
            #pragma multi_compile _ LOD_FADE_CROSSFADE
            #pragma multi_compile _ LIGHTMAP_ON
            #pragma multi_compile _ _LIGHTS_PER_OBJECT
            #pragma multi_compile _ _SHADOW_MASK_ALWAYS _SHADOW_MASK_DISTANCE
            #pragma shader_feature_local _MASK_MAP
            #pragma shader_feature_local _DETAIL_MAP
            #pragma shader_feature_local _NORMAL_MAP
            #pragma shader_feature_local _CLIPPING
            #pragma shader_feature_local _RECEIVE_SHADOWS_OFF
            #pragma shader_feature_local _PREMULTIPLY_ALPHA
            #include "Packages/com.unity.render-pipelines.core/ShaderLibrary/Common.hlsl"
            #include "ShaderInput.hlsl"
            #include "LOD.hlsl"
            #include "GI.hlsl"
            int _DirectionalLightCount;
            float4 _DirectionalLightColors[4];
            float4 _DirectionalLightMasks[4];
            float4 _DirectionalLightDirections[4];
            struct Attributes {
                float3 positionOS : POSITION;
                float3 normalOS : NORMAL;
                float4 tangentOS : TANGENT;
                float2 uv : TEXCOORD0;
                float2 lightmapUV : TEXCOORD1;
                UNITY_VERTEX_INPUT_INSTANCE_ID
            };
            struct Varyings {
                float4 positionCS : SV_POSITION;
                float3 positionWS : TEXCOORD1;
                float3 normalWS : TEXCOORD2;
                float2 uv : TEXCOORD0;
                float2 lightmapUV : TEXCOORD3;
#if defined(_NORMAL_MAP)
                float4 tangentWS : TEXCOORD4;
#endif
#if defined(_DETAIL_MAP)
                float2 detailUV : TEXCOORD5;
#endif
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
#if defined(_NORMAL_MAP)
                output.tangentWS = float4(normalize(mul((float3x3)UNITY_MATRIX_M, input.tangentOS.xyz)),
                    input.tangentOS.w * unity_WorldTransformParams.w);
#endif
#if defined(_DETAIL_MAP)
                output.detailUV = TransformDetailUV(input.uv);
#endif
                float4 st = UNITY_ACCESS_INSTANCED_PROP(UnityPerMaterial, _BaseMap_ST);
                output.uv = input.uv * st.xy + st.zw;
                output.lightmapUV = input.lightmapUV * unity_LightmapST.xy + unity_LightmapST.zw;
                return output;
            }
            #include "Shadows.hlsl"
            #include "OtherShadows.hlsl"
            #include "OtherLights.hlsl"
            float Square(float value) { return value * value; }
            float4 Fragment(Varyings input) : SV_TARGET
            {
                UNITY_SETUP_INSTANCE_ID(input);
                ClipLOD(input.positionCS.xy, unity_LODFade.x);
                InputConfig config = GetInputConfig(input.uv);
#if defined(_DETAIL_MAP)
                config.detailUV = input.detailUV;
#endif
                float4 color = GetBase(config);
                #if defined(_CLIPPING)
                    clip(color.a - UNITY_ACCESS_INSTANCED_PROP(UnityPerMaterial, _Cutoff));
                #endif
                float metallic = GetMetallic(config);
                float smoothness = GetSmoothness(config);
                float3 diffuse = color.rgb * (0.96 * (1.0 - metallic));
                float3 specular = lerp(0.04.xxx, color.rgb, metallic);
                #if defined(_PREMULTIPLY_ALPHA)
                    diffuse *= color.a;
                #endif
                float roughness = Square(1.0 - smoothness);
                float roughness2 = Square(max(roughness, 0.0078125));
                float3 interpolatedNormal = normalize(input.normalWS);
                float3 normal = interpolatedNormal;
#if defined(_NORMAL_MAP)
                float3 tangent = normalize(input.tangentWS.xyz);
                float3 bitangent = cross(interpolatedNormal, tangent) * input.tangentWS.w;
                float3 normalTS = GetNormalTS(config);
                normal = normalize(tangent * normalTS.x + bitangent * normalTS.y + interpolatedNormal * normalTS.z);
#endif
                float3 view = normalize(_WorldSpaceCameraPos - input.positionWS);
                float4 shadowMask = SampleBakedShadows(input.lightmapUV, input.positionWS);
                float3 result = SampleBakedGI(input.lightmapUV, input.positionWS, normal) * diffuse * GetOcclusion(config);
                float fresnelStrength = UNITY_ACCESS_INSTANCED_PROP(UnityPerMaterial, _Fresnel) *
                    Pow4(1.0 - saturate(dot(normal, view)));
                float fresnel = saturate(smoothness + 1.0 - 0.96 * (1.0 - metallic));
                float3 environment = SampleEnvironment(normal, view, 1.0 - smoothness);
                result += GetOcclusion(config) * environment * lerp(specular, fresnel.xxx, fresnelStrength) / (Square(roughness) + 1.0);
                for (int i = 0; i < _DirectionalLightCount; i++)
                {
                    if (!LightAffectsObject(_DirectionalLightMasks[i])) continue;
                    float3 light = _DirectionalLightDirections[i].xyz;
                    float3 halfVector = SafeNormalize(light + view);
                    float nh2 = Square(saturate(dot(normal, halfVector)));
                    float lh2 = Square(saturate(dot(light, halfVector)));
                    float d2 = Square(nh2 * (roughness2 - 1.0) + 1.00001);
                    float strength = roughness2 / (d2 * max(0.1, lh2) * (roughness * 4.0 + 2.0));
                    result += DirectionalShadow(input.positionWS, interpolatedNormal, input.positionCS.xy, i, shadowMask) * saturate(dot(normal, light)) * _DirectionalLightColors[i].rgb *
                        (diffuse + specular * strength);
                }
                #if defined(_LIGHTS_PER_OBJECT)
                    int otherCount = min((int)unity_LightData.y, 8);
                #else
                    int otherCount = _OtherLightCount;
                #endif
                float localShadowFade = LocalShadowFade(input.positionWS);
                for (int j = 0; j < otherCount; j++)
                {
                    #if defined(_LIGHTS_PER_OBJECT)
                        int index = GetOtherLightIndex((uint)j);
                    #else
                        int index = j;
                    #endif
                    if (!LightAffectsObject(_OtherLightMasks[index])) continue;
                    float3 light;
                    float attenuation = OtherLightAttenuation(index, input.positionWS, interpolatedNormal,
                        shadowMask, localShadowFade, light);
                    float3 halfVector = SafeNormalize(light + view);
                    float nh2 = Square(saturate(dot(normal, halfVector)));
                    float lh2 = Square(saturate(dot(light, halfVector)));
                    float d2 = Square(nh2 * (roughness2 - 1.0) + 1.00001);
                    float strength = roughness2 / (d2 * max(0.1, lh2) * (roughness * 4.0 + 2.0));
                    result += attenuation * saturate(dot(normal, light)) * _OtherLightColors[index].rgb *
                        (diffuse + specular * strength);
                }
                result += GetEmission(input.uv);
                return float4(result, FinalAlpha(color.a));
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
            #pragma instancing_options lodfade renderinglayer
            #pragma multi_compile _ LOD_FADE_CROSSFADE
            #pragma shader_feature_local _SHADOWS_CLIP _SHADOWS_DITHER
            #include "ShadowCasterPass.hlsl"
            ENDHLSL
        }
        Pass
        {
            Name "Meta"
            Tags { "LightMode"="Meta" }
            Cull Off
            HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex MetaVertex
            #pragma fragment MetaFragment
            #pragma shader_feature_local _MASK_MAP
            #pragma shader_feature_local _DETAIL_MAP
            #include "Packages/com.unity.render-pipelines.core/ShaderLibrary/Common.hlsl"
            #include "ShaderInput.hlsl"
            #include "LOD.hlsl"
            #include "MetaPass.hlsl"
            ENDHLSL
        }
    }
    CustomEditor "CSharpLearn.CustomSRP.MultipleCameras.Editor.CustomShaderGUI"
}
