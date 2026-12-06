Shader "CSharpLearn/HexMap/AnimatingMovement/Estuary"
{
    Properties
    {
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
            TEXTURE2D(_MainTex);
            SAMPLER(sampler_MainTex);
            CBUFFER_START(UnityPerMaterial)
                half4 _Color;
            CBUFFER_END
            #include "Water.hlsl"
            struct Attributes
            {
                float4 positionOS : POSITION;
                float2 uv : TEXCOORD0;
                float2 riverUV : TEXCOORD1;
            };
            struct Varyings
            {
                float4 positionCS : SV_POSITION;
                float2 uv : TEXCOORD0;
                float2 riverUV : TEXCOORD1;
                float2 worldXZ : TEXCOORD2;
            };
            Varyings Vertex(Attributes input)
            {
                Varyings output;
                float3 world = TransformObjectToWorld(input.positionOS.xyz);
                output.positionCS = TransformWorldToHClip(world);
                output.worldXZ = world.xz;
                output.uv = input.uv;
                output.riverUV = input.riverUV;
                return output;
            }
            half4 Fragment(Varyings input) : SV_Target
            {
                float water = lerp(max(Foam(input.uv.y, input.worldXZ), Waves(input.worldXZ) * (1 - input.uv.y)), River(input.riverUV), input.uv.x);
                return saturate(_Color + water);
            }
            ENDHLSL
        }
    }
}
