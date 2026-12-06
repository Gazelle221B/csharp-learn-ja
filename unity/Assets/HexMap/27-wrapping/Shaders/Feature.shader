Shader "CSharpLearn/HexMap/Wrapping/Feature"
{
    Properties
    {
        [HideInInspector] _BackgroundColor ("Background", Color) = (0.035, 0.055, 0.09, 1)
        _BaseColor ("Color", Color) = (1,1,1,1)
        [HideInInspector] _HexCellData ("Cell data", 2D) = "black" {}
        [HideInInspector] _GridCoordinates ("Grid coordinates", 2D) = "black" {}
        [HideInInspector] _HexMapEditMode ("Edit mode", Float) = 1
    }
    SubShader
    {
        Tags { "RenderType"="Opaque" "RenderPipeline"="UniversalPipeline" }
        Pass
        {
            Tags { "LightMode"="UniversalForward" }
            HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex Vertex
            #pragma fragment Fragment
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl"
            #include "HexCellData.hlsl"
            TEXTURE2D(_GridCoordinates);
            SAMPLER(sampler_GridCoordinates);
            float4x4 _HexWorldToLocal;
            CBUFFER_START(UnityPerMaterial)
                half4 _BaseColor;
            CBUFFER_END
            struct Attributes { float4 positionOS : POSITION; float3 normalOS : NORMAL; };
            struct Varyings { float4 positionCS : SV_POSITION; half3 normalWS : TEXCOORD0; half visibility : TEXCOORD1; half explored : TEXCOORD2; };
            Varyings Vertex(Attributes input)
            {
                Varyings output;
                float3 world = TransformObjectToWorld(input.positionOS.xyz);
                output.positionCS = TransformWorldToHClip(world);
                output.normalWS = TransformObjectToWorldNormal(input.normalOS);
                float2 localXZ = mul(_HexWorldToLocal, float4(world, 1)).xz;
                float2 gridUV = localXZ / float2(34.64101616, 30.0);
                float2 coordinates = 2.0 * (floor(gridUV) + SAMPLE_TEXTURE2D_LOD(_GridCoordinates, sampler_GridCoordinates, gridUV, 0).rg);
                if (_HexWrapWidth > 0)
                    coordinates.x -= floor(coordinates.x / _HexCellData_TexelSize.z) * _HexCellData_TexelSize.z;
                float2 dataUV = (coordinates + 0.5) * _HexCellData_TexelSize.xy;
                half2 cellData = SAMPLE_TEXTURE2D_LOD(_HexCellData, sampler_HexCellData, dataUV, 0).rg;
                half visible = cellData.r;
                output.explored = lerp(cellData.g, 1, _HexMapEditMode);
                output.visibility = lerp(0.25, 1.0, lerp(visible, 1, _HexMapEditMode));
                return output;
            }
            half4 Fragment(Varyings input) : SV_Target
            {
                Light light = GetMainLight();
                half3 normal = normalize(input.normalWS);
                half3 illumination = SampleSH(normal) + light.color * saturate(dot(normal, light.direction));
                return half4(lerp(_BackgroundColor.rgb, _BaseColor.rgb * illumination * input.visibility, input.explored), _BaseColor.a);
            }
            ENDHLSL
        }
    }
}
