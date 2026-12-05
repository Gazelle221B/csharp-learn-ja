// Catlike Coding Seamless Cube Sphere cube-map material, adapted for URP 17.6. MIT-0.
Shader "ProceduralMeshes/SeamlessCubeSphere/Position URP"
{
    Properties
    {
        _BaseColor("Base Color", Color) = (0.18, 0.62, 0.85, 1)
        _CubeMap("Cube Map", Cube) = "white" {}
        [Toggle(_CUBE_MAP)] _UseCubeMap("Use Cube Map", Float) = 0
        _NormalMap("Object Space Normal Cube Map", Cube) = "" {}
        [Toggle(_NORMALMAP)] _UseNormalMap("Use Object Space Normal Map", Float) = 0
    }
    SubShader
    {
        Tags { "RenderPipeline" = "UniversalPipeline" "RenderType" = "Opaque" }
        Pass
        {
            Tags { "LightMode" = "UniversalForward" }
            HLSLPROGRAM
            #pragma vertex Vert
            #pragma fragment Frag
            #pragma shader_feature_local _CUBE_MAP
            #pragma shader_feature_local _NORMALMAP
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl"
            TEXTURECUBE(_CubeMap);
            SAMPLER(sampler_CubeMap);
            TEXTURECUBE(_NormalMap);
            SAMPLER(sampler_NormalMap);
            CBUFFER_START(UnityPerMaterial)
                float4 _BaseColor;
                float _UseCubeMap;
                float _UseNormalMap;
            CBUFFER_END
            struct Attributes { float3 positionOS : POSITION; };
            struct Varyings
            {
                float4 positionCS : SV_POSITION;
                float3 directionOS : TEXCOORD0;
            };
            Varyings Vert(Attributes input)
            {
                Varyings output;
                output.positionCS = TransformObjectToHClip(input.positionOS);
                output.directionOS = input.positionOS;
                return output;
            }
            half4 Frag(Varyings input) : SV_Target
            {
                // 単位球では、中心から表面への向きがその場所の法線になる。
                float3 directionOS = normalize(input.directionOS);
                float3 normalOS = directionOS;
                #if defined(_NORMALMAP)
                    normalOS = normalize(SAMPLE_TEXTURECUBE(_NormalMap, sampler_NormalMap, directionOS).xyz * 2.0 - 1.0);
                #endif
                float3 normalWS = TransformObjectToWorldNormal(normalOS);
                Light light = GetMainLight();
                half3 albedo = _BaseColor.rgb;
                #if defined(_CUBE_MAP)
                    albedo *= SAMPLE_TEXTURECUBE(_CubeMap, sampler_CubeMap, directionOS).rgb;
                #endif
                half3 lighting = SampleSH(normalWS) + light.color * saturate(dot(normalWS, light.direction));
                return half4(albedo * lighting, 1);
            }
            ENDHLSL
        }
    }
}
