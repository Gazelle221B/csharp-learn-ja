// Height colors follow Catlike Coding Surface Elevation, adapted for URP 17.6.
Shader "CSharpLearn/PseudorandomSurfaces/SphericalElevation/Displacement"
{
    Properties
    {
        _DisplacementScale ("Height color scale", Float) = 2
        [Toggle] _IsPlane ("Plane surface", Float) = 1
    }
    SubShader
    {
        Tags { "RenderPipeline" = "UniversalPipeline" "RenderType" = "Opaque" "Queue" = "Geometry" }
        Pass
        {
            Name "HeightForward"
            Tags { "LightMode" = "UniversalForward" }
            HLSLPROGRAM
            #pragma vertex Vertex
            #pragma fragment Fragment
            #pragma multi_compile _ _MAIN_LIGHT_SHADOWS _MAIN_LIGHT_SHADOWS_CASCADE _MAIN_LIGHT_SHADOWS_SCREEN
            #pragma multi_compile_fragment _ _SHADOWS_SOFT
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl"

            CBUFFER_START(UnityPerMaterial)
                float _DisplacementScale;
                float _IsPlane;
            CBUFFER_END

            struct Attributes
            {
                float4 positionOS : POSITION;
                float3 normalOS : NORMAL;
            };
            struct Varyings
            {
                float4 positionCS : SV_POSITION;
                float3 positionWS : TEXCOORD0;
                float3 normalWS : TEXCOORD1;
                float height : TEXCOORD2;
            };

            Varyings Vertex(Attributes input)
            {
                Varyings output;
                VertexPositionInputs positions = GetVertexPositionInputs(input.positionOS.xyz);
                output.positionCS = positions.positionCS;
                output.positionWS = positions.positionWS;
                output.normalWS = TransformObjectToWorldNormal(input.normalOS);
                output.height = _IsPlane > 0.5 ? input.positionOS.y : length(input.positionOS.xyz) - 1;
                return output;
            }

            half4 Fragment(Varyings input) : SV_Target
            {
                half height = input.height * _DisplacementScale;
                half3 color = height < 0 ? half3(saturate(-height), 0, 0) : saturate(height).xxx;
                half3 normal = normalize(input.normalWS);
                Light light = GetMainLight(TransformWorldToShadowCoord(input.positionWS));
                half3 lighting = SampleSH(normal) + light.color * saturate(dot(normal, light.direction))
                    * light.distanceAttenuation * light.shadowAttenuation;
                return half4(color * lighting, 1);
            }
            ENDHLSL
        }
    }
}
