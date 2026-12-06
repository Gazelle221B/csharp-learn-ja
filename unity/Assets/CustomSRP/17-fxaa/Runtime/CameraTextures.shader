Shader "Hidden/Custom SRP/17 Camera Textures"
{
    SubShader
    {
        HLSLINCLUDE
        #include "Packages/com.unity.render-pipelines.core/ShaderLibrary/Common.hlsl"
        TEXTURE2D(_ParticleCopySource);
        SAMPLER(sampler_linear_clamp);
        SAMPLER(sampler_point_clamp);
        struct Varyings { float4 positionCS : SV_POSITION; float2 uv : TEXCOORD0; };
        Varyings Vertex(uint vertexID : SV_VertexID)
        {
            Varyings output;
            output.positionCS = GetFullScreenTriangleVertexPosition(vertexID);
            output.uv = GetFullScreenTriangleTexCoord(vertexID);
            return output;
        }
        float4 ColorFragment(Varyings input) : SV_TARGET
        {
            return SAMPLE_TEXTURE2D_LOD(_ParticleCopySource, sampler_linear_clamp, input.uv, 0);
        }
        float DepthFragment(Varyings input) : SV_TARGET
        {
            return SAMPLE_TEXTURE2D_LOD(_ParticleCopySource, sampler_point_clamp, input.uv, 0).r;
        }
        ENDHLSL
        Pass
        {
            ZTest Always ZWrite Off Cull Off
            HLSLPROGRAM
            #pragma vertex Vertex
            #pragma fragment ColorFragment
            ENDHLSL
        }
        Pass
        {
            ZTest Always ZWrite Off Cull Off
            HLSLPROGRAM
            #pragma vertex Vertex
            #pragma fragment DepthFragment
            ENDHLSL
        }
    }
}
