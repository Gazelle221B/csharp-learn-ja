Shader "CSharpLearn/HexMap/Wrapping/Terrain"
{
    Properties
    {
        [HideInInspector] _BackgroundColor ("Background", Color) = (0.035, 0.055, 0.09, 1)
        [HideInInspector] _HexCellData ("Cell data", 2D) = "black" {}
        [HideInInspector] _HexMapEditMode ("Edit mode", Float) = 1
        [HideInInspector] _ClimateData ("Climate values", 2D) = "black" {}
        [HideInInspector] _ShowClimate ("Show climate", Float) = 0
        _MainTex ("Terrain Texture Array", 2DArray) = "white" {}
        _GridTex ("Hex Grid", 2D) = "white" {}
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
            #pragma multi_compile_local _ GRID_ON
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl"
            #include "HexCellData.hlsl"
            TEXTURE2D(_ClimateData);
            SAMPLER(sampler_ClimateData);
            TEXTURE2D_ARRAY(_MainTex);
            SAMPLER(sampler_MainTex);
            TEXTURE2D(_GridTex);
            SAMPLER(sampler_GridTex);
            CBUFFER_START(UnityPerMaterial)
                float _TextureScale;
                float _ShowClimate;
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
                half3 visibility : TEXCOORD3;
                half explored : TEXCOORD4;
                float climate : TEXCOORD5;
            };
            float GetClimate(float index)
            {
                float row = floor((index + 0.5) * _HexCellData_TexelSize.x);
                float2 uv = float2(index - row * _HexCellData_TexelSize.z + 0.5, row + 0.5) * _HexCellData_TexelSize.xy;
                return SAMPLE_TEXTURE2D_LOD(_ClimateData, sampler_ClimateData, uv, 0).r;
            }
            Varyings Vertex(Attributes input)
            {
                Varyings output;
                output.positionWS = TransformObjectToWorld(input.positionOS.xyz);
                output.positionCS = TransformWorldToHClip(output.positionWS);
                output.normalWS = TransformObjectToWorldNormal(input.normalOS);
                float4 cell0 = GetCellData(input.terrainTypes.x);
                float4 cell1 = GetCellData(input.terrainTypes.y);
                float4 cell2 = GetCellData(input.terrainTypes.z);
                output.terrainTypes = float3(cell0.a, cell1.a, cell2.a) * 255;
                output.visibility = lerp(0.25, 1.0, float3(cell0.r, cell1.r, cell2.r));
                output.weights = input.color.rgb;
                output.explored = dot(float3(cell0.g, cell1.g, cell2.g), input.color.rgb);
                output.climate = GetClimate(input.terrainTypes.x) * input.color.r +
                    GetClimate(input.terrainTypes.y) * input.color.g + GetClimate(input.terrainTypes.z) * input.color.b;
                return output;
            }
            half4 Fragment(Varyings input) : SV_Target
            {
                if (_ShowClimate > 0.5)
                {
                    half3 climateColor = lerp(half3(0.035, 0.055, 0.09), half3(1, 0.95, 0.7), saturate(input.climate));
                    #if defined(GRID_ON)
                        float2 gridUV = input.positionWS.xz / float2(34.641016, 30.0);
                        climateColor *= SAMPLE_TEXTURE2D(_GridTex, sampler_GridTex, gridUV).r;
                    #endif
                    return half4(climateColor, 1);
                }
                float2 uv = WrapTextureUV(input.positionWS.xz, _TextureScale, 2.0);
                half3 albedo = SAMPLE_TEXTURE2D_ARRAY(_MainTex, sampler_MainTex, uv, input.terrainTypes.x).rgb * input.weights.r * input.visibility.r;
                albedo += SAMPLE_TEXTURE2D_ARRAY(_MainTex, sampler_MainTex, uv, input.terrainTypes.y).rgb * input.weights.g * input.visibility.g;
                albedo += SAMPLE_TEXTURE2D_ARRAY(_MainTex, sampler_MainTex, uv, input.terrainTypes.z).rgb * input.weights.b * input.visibility.b;
                if (_ShowWeights > 0.5) return half4(lerp(_BackgroundColor.rgb, input.weights, input.explored), 1);
                #if defined(GRID_ON)
                    float2 gridUV = input.positionWS.xz / float2(34.641016, 30.0);
                    albedo *= SAMPLE_TEXTURE2D(_GridTex, sampler_GridTex, gridUV).r;
                #endif
                Light light = GetMainLight();
                half3 normal = normalize(input.normalWS);
                half3 illumination = SampleSH(normal) + light.color * saturate(dot(normal, light.direction));
                illumination = max(illumination, _MinIllumination);
                return half4(lerp(_BackgroundColor.rgb, albedo * illumination, input.explored), 1);
            }
            ENDHLSL
        }
    }
}
