Shader "Hidden/Custom SRP/11 Post FX"
{
    SubShader
    {
        Cull Off ZTest Always ZWrite Off
        HLSLINCLUDE
        #include "Packages/com.unity.render-pipelines.core/ShaderLibrary/Common.hlsl"
        #include "Packages/com.unity.render-pipelines.core/ShaderLibrary/Filtering.hlsl"
        TEXTURE2D(_PostFXSource);
        TEXTURE2D(_PostFXSource2);
        SAMPLER(sampler_linear_clamp);
        float4 _PostFXSource_TexelSize;
        float4 _BloomThreshold;
        float4 _PostFXSourceScaleBias;
        float4 _BloomCameraRect;
        float _BloomIntensity;
        float _BloomBicubicUpsampling;
        struct Varyings { float4 positionCS : SV_POSITION; float2 uv : TEXCOORD0; };
        Varyings Vertex(uint vertexID : SV_VertexID)
        {
            Varyings output;
            output.positionCS = GetFullScreenTriangleVertexPosition(vertexID);
            output.uv = GetFullScreenTriangleTexCoord(vertexID);
            return output;
        }
        float3 Source(float2 uv)
        {
            return SAMPLE_TEXTURE2D_LOD(_PostFXSource, sampler_linear_clamp, uv, 0).rgb;
        }
        float4 Prefilter(Varyings input) : SV_TARGET
        {
            float3 color = Source(input.uv * _PostFXSourceScaleBias.xy + _PostFXSourceScaleBias.zw);
            float brightness = Max3(color.r, color.g, color.b);
            float soft = clamp(brightness + _BloomThreshold.y, 0.0, _BloomThreshold.z);
            soft = soft * soft * _BloomThreshold.w;
            float contribution = max(soft, brightness - _BloomThreshold.x) / max(brightness, 0.00001);
            return float4(color * contribution, 1.0);
        }
        float4 Horizontal(Varyings input) : SV_TARGET
        {
            const float weights[9] = {
                0.01621622, 0.05405405, 0.12162162, 0.19459459, 0.22702703,
                0.19459459, 0.12162162, 0.05405405, 0.01621622
            };
            float3 color = 0.0;
            for (int i = 0; i < 9; i++)
                color += Source(input.uv + float2((i - 4) * 2.0 * _PostFXSource_TexelSize.x, 0.0)) * weights[i];
            return float4(color, 1.0);
        }
        float4 Vertical(Varyings input) : SV_TARGET
        {
            const float offsets[5] = { -3.23076923, -1.38461538, 0.0, 1.38461538, 3.23076923 };
            const float weights[5] = { 0.07027027, 0.31621622, 0.22702703, 0.31621622, 0.07027027 };
            float3 color = 0.0;
            for (int i = 0; i < 5; i++)
                color += Source(input.uv + float2(0.0, offsets[i] * _PostFXSource_TexelSize.y)) * weights[i];
            return float4(color, 1.0);
        }
        float3 LowResolution(float2 uv)
        {
            if (_BloomBicubicUpsampling > 0.5)
                return SampleTexture2DBicubic(TEXTURE2D_ARGS(_PostFXSource, sampler_linear_clamp),
                    uv, _PostFXSource_TexelSize.zwxy, 1.0, 0).rgb;
            return Source(uv);
        }
        float4 Combine(Varyings input) : SV_TARGET
        {
            float4 high = SAMPLE_TEXTURE2D_LOD(_PostFXSource2, sampler_linear_clamp, input.uv, 0);
            return float4(LowResolution(input.uv) * _BloomIntensity + high.rgb, high.a);
        }
        float4 FinalCombine(Varyings input) : SV_TARGET
        {
            float4 high = SAMPLE_TEXTURE2D_LOD(_PostFXSource2, sampler_linear_clamp, input.uv, 0);
            float2 localUV = (input.uv - _BloomCameraRect.zw) / _BloomCameraRect.xy;
            if (any(localUV < 0.0) || any(localUV > 1.0)) return high;
            return float4(LowResolution(localUV) * _BloomIntensity + high.rgb, high.a);
        }
        ENDHLSL
        Pass
        {
            Name "Bloom prefilter"
            HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex Vertex
            #pragma fragment Prefilter
            ENDHLSL
        }
        Pass
        {
            Name "Bloom horizontal"
            HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex Vertex
            #pragma fragment Horizontal
            ENDHLSL
        }
        Pass
        {
            Name "Bloom vertical"
            HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex Vertex
            #pragma fragment Vertical
            ENDHLSL
        }
        Pass
        {
            Name "Bloom combine"
            HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex Vertex
            #pragma fragment Combine
            ENDHLSL
        }
        Pass
        {
            Name "Bloom final composite"
            HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex Vertex
            #pragma fragment FinalCombine
            ENDHLSL
        }
    }
}
