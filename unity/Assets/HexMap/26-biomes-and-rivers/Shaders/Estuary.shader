Shader "CSharpLearn/HexMap/BiomesAndRivers/Estuary"
{
    Properties
    {
        [HideInInspector] _BackgroundColor ("Background", Color) = (0.035, 0.055, 0.09, 1)
        [HideInInspector] _HexCellData ("Cell data", 2D) = "black" {}
        [HideInInspector] _HexMapEditMode ("Edit mode", Float) = 1
        [HideInInspector] _HideForClimate ("Hide for climate", Float) = 0
        _MainTex ("Water noise", 2D) = "white" {}
        _Color ("Water color", Color) = (0.08, 0.32, 0.48, 0.55)
    }
    SubShader
    {
        Tags { "RenderType"="Transparent" "Queue"="Transparent-9" "RenderPipeline"="UniversalPipeline" }
        Pass
        {
            Tags { "LightMode"="UniversalForward" }
            Blend SrcAlpha OneMinusSrcAlpha
            ZWrite Off
            HLSLPROGRAM
            #pragma vertex Vertex
            #pragma fragment Fragment
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
            #include "HexCellData.hlsl"
            TEXTURE2D(_MainTex);
            SAMPLER(sampler_MainTex);
            CBUFFER_START(UnityPerMaterial)
                half4 _Color;
                float _HideForClimate;
            CBUFFER_END
            #include "Water.hlsl"
            struct Attributes
            {
                float4 positionOS : POSITION;
                float2 uv : TEXCOORD0;
                float2 riverUV : TEXCOORD1;
                float3 cellIndices : TEXCOORD2;
                half4 weights : COLOR;
            };
            struct Varyings
            {
                float4 positionCS : SV_POSITION;
                float2 uv : TEXCOORD0;
                float2 riverUV : TEXCOORD1;
                float2 worldXZ : TEXCOORD2;
                half visibility : TEXCOORD3; half explored : TEXCOORD4;
            };
            Varyings Vertex(Attributes input)
            {
                Varyings output;
                float3 world = TransformObjectToWorld(input.positionOS.xyz);
                output.positionCS = TransformWorldToHClip(world);
                output.worldXZ = world.xz;
                output.uv = input.uv;
                output.riverUV = input.riverUV;
                output.visibility = GetCellVisibility(input.cellIndices, input.weights.rgb);
                output.explored = GetCellExploration(input.cellIndices, input.weights.rgb);
                return output;
            }
            half4 Fragment(Varyings input) : SV_Target
            {
                clip(0.5 - _HideForClimate);
                float water = lerp(max(Foam(input.uv.y, input.worldXZ), Waves(input.worldXZ) * (1 - input.uv.y)), River(input.riverUV), input.uv.x);
                half4 color = saturate(_Color + water);
                color.rgb *= input.visibility;
                color.a *= input.explored;
                return color;
            }
            ENDHLSL
        }
    }
}
