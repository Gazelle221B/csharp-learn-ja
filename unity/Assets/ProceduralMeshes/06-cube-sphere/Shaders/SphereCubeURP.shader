// Catlike Coding UV Sphere cube-map material, adapted for URP 17.6. MIT-0.
Shader "ProceduralMeshes/CubeSphere/Cube Map URP"
{
    Properties
    {
        _BaseMap ("Base Cube Map", Cube) = "white" {}
        _NormalMap ("Object Space Normal Cube Map", Cube) = "" {}
        [Toggle(_NORMALMAP)] _UseNormalMap ("Use Object Space Normal Map", Float) = 0
    }
    SubShader
    {
        Tags { "RenderPipeline"="UniversalPipeline" "RenderType"="Opaque" }
        Pass
        {
            Tags { "LightMode"="UniversalForward" }
            HLSLPROGRAM
            #pragma vertex Vert
            #pragma fragment Frag
            #pragma shader_feature_local _NORMALMAP
            #pragma multi_compile _ _MAIN_LIGHT_SHADOWS _MAIN_LIGHT_SHADOWS_CASCADE _MAIN_LIGHT_SHADOWS_SCREEN
            #pragma multi_compile_fragment _ _SHADOWS_SOFT
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl"
            TEXTURECUBE(_BaseMap); SAMPLER(sampler_BaseMap);
            TEXTURECUBE(_NormalMap); SAMPLER(sampler_NormalMap);
            struct Attributes { float4 positionOS : POSITION; float3 normalOS : NORMAL; };
            struct Varyings
            {
                float4 positionCS : SV_POSITION;
                float3 positionOS : TEXCOORD0;
                float3 positionWS : TEXCOORD1;
                float3 normalWS : TEXCOORD2;
            };
            Varyings Vert(Attributes input)
            {
                Varyings output;
                VertexPositionInputs position = GetVertexPositionInputs(input.positionOS.xyz);
                output.positionCS = position.positionCS;
                output.positionWS = position.positionWS;
                output.positionOS = input.positionOS.xyz;
                output.normalWS = TransformObjectToWorldNormal(input.normalOS);
                return output;
            }
            half4 Frag(Varyings input) : SV_Target
            {
                float3 direction = normalize(input.positionOS);
                half3 color = SAMPLE_TEXTURECUBE(_BaseMap, sampler_BaseMap, direction).rgb;
                half3 normalWS = normalize(input.normalWS);
                #if defined(_NORMALMAP)
                    // 色変換なしで読んだ 0〜1 を、物体内の向き -1〜1 に戻す。
                    float3 normalOS = SAMPLE_TEXTURECUBE(_NormalMap, sampler_NormalMap, direction).xyz * 2.0 - 1.0;
                    normalWS = TransformObjectToWorldNormal(normalize(normalOS));
                #endif
                Light light = GetMainLight(TransformWorldToShadowCoord(input.positionWS));
                half3 lighting = SampleSH(normalWS) + light.color * saturate(dot(normalWS, light.direction))
                    * light.distanceAttenuation * light.shadowAttenuation;
                return half4(color * lighting, 1);
            }
            ENDHLSL
        }
        UsePass "Universal Render Pipeline/Lit/DepthOnly"
        UsePass "Universal Render Pipeline/Lit/ShadowCaster"
    }
}

