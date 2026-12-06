Shader "CSharpLearn/HexMap/TerrainTextures/Terrain"
{
    Properties
    {
        _MainTex ("Terrain Texture Array", 2DArray) = "white" {}
        _ShowWeights ("Show Blend Weights", Float) = 0
        _TextureScale ("World Texture Scale", Float) = 0.02
        _MinIllumination ("Minimum Illumination", Float) = 0
    }
    SubShader
    {
        Tags { "RenderType"="Opaque" "RenderPipeline"="UniversalPipeline" }
        Pass
        {
            Tags { "LightMode"="UniversalForward" }
            HLSLPROGRAM
            #pragma target 3.5
            #pragma require 2darray
            #pragma vertex Vertex
            #pragma fragment Fragment
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl"
            TEXTURE2D_ARRAY(_MainTex);
            SAMPLER(sampler_MainTex);
            CBUFFER_START(UnityPerMaterial)
                float _TextureScale;
                float _ShowWeights;
                float _MinIllumination;
            CBUFFER_END
            struct Attributes
            {
                float4 positionOS : POSITION;
                float3 normalOS : NORMAL;
                half4 color : COLOR;
                float3 terrainTypes : TEXCOORD2;
            };
            struct Varyings
            {
                float4 positionCS : SV_POSITION;
                float3 positionWS : TEXCOORD0;
                half3 normalWS : TEXCOORD1;
                float3 terrainTypes : TEXCOORD2;
                half3 weights : COLOR;
            };
            Varyings Vertex(Attributes input)
            {
                Varyings output;
                output.positionWS = TransformObjectToWorld(input.positionOS.xyz);
                output.positionCS = TransformWorldToHClip(output.positionWS);
                output.normalWS = TransformObjectToWorldNormal(input.normalOS);
                output.terrainTypes = input.terrainTypes;
                output.weights = input.color.rgb;
                return output;
            }
            half4 Fragment(Varyings input) : SV_Target
            {
                float2 uv = input.positionWS.xz * _TextureScale;
                half3 albedo = SAMPLE_TEXTURE2D_ARRAY(_MainTex, sampler_MainTex, uv, input.terrainTypes.x).rgb * input.weights.r;
                albedo += SAMPLE_TEXTURE2D_ARRAY(_MainTex, sampler_MainTex, uv, input.terrainTypes.y).rgb * input.weights.g;
                albedo += SAMPLE_TEXTURE2D_ARRAY(_MainTex, sampler_MainTex, uv, input.terrainTypes.z).rgb * input.weights.b;
                if (_ShowWeights > 0.5) return half4(input.weights, 1);
                Light light = GetMainLight();
                half3 normal = normalize(input.normalWS);
                half3 illumination = SampleSH(normal) + light.color * saturate(dot(normal, light.direction));
                illumination = max(illumination, _MinIllumination);
                return half4(albedo * illumination, 1);
            }
            ENDHLSL
        }
    }
}
