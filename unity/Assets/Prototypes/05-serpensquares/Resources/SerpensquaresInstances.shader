Shader "CSharpLearn/Prototypes/Serpensquares/Instances"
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
            struct Instance { float3 position; float3 scale; float2 direction; float3 color; };
            StructuredBuffer<Instance> _Instances;
            struct Attributes { float3 positionOS : POSITION; float3 normalOS : NORMAL; uint instanceID : SV_InstanceID; };
            struct Varyings { float4 positionCS : SV_POSITION; float3 color : TEXCOORD0; };
            Varyings Vertex(Attributes input)
            {
                Instance item = _Instances[input.instanceID];
                float3 p = input.positionOS * item.scale;
                float2 d = item.direction;
                float3 world = item.position + float3(p.x * d.y + p.z * d.x, p.y, -p.x * d.x + p.z * d.y);
                float3 n = input.normalOS;
                n = float3(n.x * d.y + n.z * d.x, n.y, -n.x * d.x + n.z * d.y);
                Varyings output;
                output.positionCS = TransformWorldToHClip(world);
                output.color = item.color * (0.65 + 0.35 * saturate(dot(n, normalize(float3(-0.4, 1, -0.3)))));
                return output;
            }
            half4 Fragment(Varyings input) : SV_Target { return half4(input.color, 1); }
            ENDHLSL
        }
    }
}
