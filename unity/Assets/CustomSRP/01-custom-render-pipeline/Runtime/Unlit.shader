Shader "Custom SRP/01 Unlit"
{
    Properties
    {
        _BaseColor ("Color", Color) = (1,1,1,1)
        [Enum(UnityEngine.Rendering.BlendMode)] _SrcBlend ("Source blend", Float) = 1
        [Enum(UnityEngine.Rendering.BlendMode)] _DstBlend ("Destination blend", Float) = 0
        [Toggle] _ZWrite ("Write depth", Float) = 1
    }
    SubShader
    {
        Tags { "RenderType"="Opaque" }
        Pass
        {
            Tags { "LightMode"="SRPDefaultUnlit" }
            Blend [_SrcBlend] [_DstBlend]
            ZWrite [_ZWrite]
            HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex Vertex
            #pragma fragment Fragment
            #include "Packages/com.unity.render-pipelines.core/ShaderLibrary/Common.hlsl"
            CBUFFER_START(UnityPerDraw)
                float4x4 unity_ObjectToWorld;
                float4x4 unity_WorldToObject;
                float4 unity_LODFade;
                float4 unity_WorldTransformParams;
            CBUFFER_END
            float4x4 unity_MatrixVP;
            #define UNITY_MATRIX_M unity_ObjectToWorld
            #define UNITY_MATRIX_I_M unity_WorldToObject
            CBUFFER_START(UnityPerMaterial)
                float4 _BaseColor;
            CBUFFER_END
            struct Attributes {
                float3 positionOS : POSITION;
            };
            struct Varyings {
                float4 positionCS : SV_POSITION;
            };
            Varyings Vertex(Attributes input)
            {
                Varyings output;
                output.positionCS = mul(unity_MatrixVP, mul(UNITY_MATRIX_M, float4(input.positionOS, 1)));
                return output;
            }
            float4 Fragment(Varyings input) : SV_TARGET
            {
                float4 color = _BaseColor;
                return color;
            }
            ENDHLSL
        }
    }
}
