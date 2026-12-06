Shader "CSharpLearn/HexMap/Rivers/River"
{
    Properties
    {
        _MainTex ("Flow noise", 2D) = "white" {}
        _Color ("Water color", Color) = (0.05, 0.3, 0.65, 0.35)
    }
    SubShader
    {
        Tags { "RenderType"="Transparent" "Queue"="Transparent" "RenderPipeline"="UniversalPipeline" }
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
            struct Attributes { float4 positionOS : POSITION; float2 uv : TEXCOORD0; };
            struct Varyings { float4 positionCS : SV_POSITION; float2 uv : TEXCOORD0; };
            Varyings Vertex(Attributes input)
            {
                Varyings output;
                output.positionCS = TransformObjectToHClip(input.positionOS.xyz);
                output.uv = input.uv;
                return output;
            }
            half4 Fragment(Varyings input) : SV_Target
            {
                float2 uv = input.uv;
                uv.x = uv.x * 0.0625 + _Time.y * 0.005;
                uv.y -= _Time.y * 0.25;
                half noise = SAMPLE_TEXTURE2D(_MainTex, sampler_MainTex, uv).r;
                float2 uv2 = input.uv;
                uv2.x = uv2.x * 0.0625 - _Time.y * 0.0052;
                uv2.y -= _Time.y * 0.23;
                half noise2 = SAMPLE_TEXTURE2D(_MainTex, sampler_MainTex, uv2).a;
                return saturate(_Color + noise * noise2);
            }
            ENDHLSL
        }
    }
}
