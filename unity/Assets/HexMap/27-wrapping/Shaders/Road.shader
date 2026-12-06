Shader "CSharpLearn/HexMap/Wrapping/Road"
{
    Properties
    {
        [HideInInspector] _BackgroundColor ("Background", Color) = (0.035, 0.055, 0.09, 1)
        [HideInInspector] _HexCellData ("Cell data", 2D) = "black" {}
        [HideInInspector] _HexMapEditMode ("Edit mode", Float) = 1
        _MainTex ("Road noise", 2D) = "white" {}
        _Color ("Road color", Color) = (0.55, 0.36, 0.20, 1)
    }
    SubShader
    {
        Tags { "RenderType"="Transparent" "Queue"="Transparent-10" "RenderPipeline"="UniversalPipeline" }
        Pass
        {
            Tags { "LightMode"="UniversalForward" }
            Blend SrcAlpha OneMinusSrcAlpha
            ZWrite Off
            Offset -1, -1
            HLSLPROGRAM
            #pragma vertex Vertex
            #pragma fragment Fragment
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl"
            #include "HexCellData.hlsl"
            TEXTURE2D(_MainTex);
            SAMPLER(sampler_MainTex);
            CBUFFER_START(UnityPerMaterial)
                half4 _Color;
            CBUFFER_END
            struct Attributes { float4 positionOS : POSITION; float3 normalOS : NORMAL; float2 uv : TEXCOORD0; float3 cellIndices : TEXCOORD2; half4 weights : COLOR; };
            struct Varyings { float4 positionCS : SV_POSITION; float3 positionWS : TEXCOORD0; half3 normalWS : TEXCOORD1; float2 uv : TEXCOORD2; half visibility : TEXCOORD3; half explored : TEXCOORD4; };
            Varyings Vertex(Attributes input)
            {
                Varyings output;
                output.positionWS = TransformObjectToWorld(input.positionOS.xyz);
                output.positionCS = TransformWorldToHClip(output.positionWS);
                output.normalWS = TransformObjectToWorldNormal(input.normalOS);
                output.uv = input.uv;
                output.visibility = GetCellVisibility(input.cellIndices, input.weights.rgb);
                output.explored = GetCellExploration(input.cellIndices, input.weights.rgb);
                return output;
            }
            half4 Fragment(Varyings input) : SV_Target
            {
                half4 noise = SAMPLE_TEXTURE2D(_MainTex, sampler_MainTex, WrapTextureUV(input.positionWS.xz, 0.025, 3.0));
                half3 color = _Color.rgb * (noise.y * 0.75 + 0.25);
                half alpha = smoothstep(0.4, 0.7, input.uv.x * (noise.x + 0.5));
                Light light = GetMainLight();
                half diffuse = saturate(dot(normalize(input.normalWS), light.direction));
                color *= 0.35 + light.color * diffuse * 0.65;
                return half4(color * input.visibility, alpha * _Color.a * input.explored);
            }
            ENDHLSL
        }
    }
}
