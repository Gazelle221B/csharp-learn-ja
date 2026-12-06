Shader "Hidden/Custom SRP/17 Present"
{
    SubShader
    {
        Pass
        {
            Blend [_FinalSrcBlend] [_FinalDstBlend]
            ZTest Always ZWrite Off Cull Off
            HLSLPROGRAM
            #pragma vertex Vertex
            #pragma fragment Fragment
            #pragma target 3.5
            #include "Packages/com.unity.render-pipelines.core/ShaderLibrary/Common.hlsl"
            #include "Packages/com.unity.render-pipelines.core/ShaderLibrary/Color.hlsl"
            #include "Packages/com.unity.render-pipelines.core/ShaderLibrary/Filtering.hlsl"
            TEXTURE2D(_CustomSource);
            SAMPLER(sampler_linear_clamp);
            float4 _CustomSourceSize;
            float _CustomBicubic;
            float _CustomFlipY;
            float _CustomEncodeSRGB;
            struct Varyings { float4 positionCS : SV_POSITION; float2 uv : TEXCOORD0; };
            Varyings Vertex(uint vertexID : SV_VertexID)
            {
                Varyings output;
                output.positionCS = GetFullScreenTriangleVertexPosition(vertexID);
                output.uv = GetFullScreenTriangleTexCoord(vertexID);
                if (_CustomFlipY > 0.5) output.uv.y = 1.0 - output.uv.y;
                return output;
            }
            float4 Fragment(Varyings input) : SV_TARGET
            {
                float4 color = _CustomBicubic > 0.5
                    ? SampleTexture2DBicubic(TEXTURE2D_ARGS(_CustomSource, sampler_linear_clamp),
                        input.uv, _CustomSourceSize, 1.0, 0)
                    : SAMPLE_TEXTURE2D(_CustomSource, sampler_linear_clamp, input.uv);
                if (_CustomEncodeSRGB > 0.5) color.rgb = LinearToSRGB(color.rgb);
                return color;
            }
            ENDHLSL
        }
        Pass
        {
            ZTest Always ZWrite Off Cull Off
            HLSLPROGRAM
            #pragma vertex Vertex
            #pragma fragment Fragment
            #include "Packages/com.unity.render-pipelines.core/ShaderLibrary/Common.hlsl"
            float4 _CustomClearColor;
            float4 Vertex(uint vertexID : SV_VertexID) : SV_POSITION
            {
                return GetFullScreenTriangleVertexPosition(vertexID);
            }
            float4 Fragment() : SV_TARGET { return _CustomClearColor; }
            ENDHLSL
        }
        Pass
        {
            ZTest Always ZWrite On Cull Off ColorMask 0
            HLSLPROGRAM
            #pragma vertex Vertex
            #pragma fragment Fragment
            #include "Packages/com.unity.render-pipelines.core/ShaderLibrary/Common.hlsl"
            TEXTURE2D_FLOAT(_CustomSource);
            SAMPLER(sampler_point_clamp);
            struct Varyings { float4 positionCS : SV_POSITION; float2 uv : TEXCOORD0; };
            Varyings Vertex(uint vertexID : SV_VertexID)
            {
                Varyings output;
                output.positionCS = GetFullScreenTriangleVertexPosition(vertexID);
                output.uv = GetFullScreenTriangleTexCoord(vertexID);
                return output;
            }
            float Fragment(Varyings input) : SV_Depth
            {
                return SAMPLE_TEXTURE2D_LOD(_CustomSource, sampler_point_clamp, input.uv, 0).r;
            }
            ENDHLSL
        }

    }
}
