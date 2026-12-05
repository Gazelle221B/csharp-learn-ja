Shader "CSharpLearn/Prototypes/Minecomb/Blocks"
{
    SubShader
    {
        Tags { "RenderPipeline"="UniversalPipeline" "RenderType"="Opaque" }
        Pass
        {
            Tags { "LightMode"="UniversalForward" }
            HLSLPROGRAM
            #pragma vertex Vertex
            #pragma fragment Fragment
            #pragma target 4.5
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
            StructuredBuffer<float3> _Positions;
            StructuredBuffer<float3> _Colors;
            int _SelectedCell;
            struct Attributes { float3 positionOS : POSITION; float3 normalOS : NORMAL; uint instanceID : SV_InstanceID; };
            struct Varyings { float4 positionCS : SV_POSITION; float3 color : TEXCOORD0; };
            Varyings Vertex(Attributes input)
            {
                Varyings output;
                float3 world = input.positionOS + _Positions[input.instanceID];
                output.positionCS = TransformWorldToHClip(world);
                float shade = 0.65 + 0.35 * saturate(dot(input.normalOS, normalize(float3(-0.4, 1, -0.3))));
                output.color = _Colors[input.instanceID] * shade;
                if (input.instanceID / 35 == (uint)_SelectedCell) output.color += float3(0.06, 0.13, 0.16);
                return output;
            }
            half4 Fragment(Varyings input) : SV_Target { return half4(input.color, 1); }
            ENDHLSL
        }
    }
}
