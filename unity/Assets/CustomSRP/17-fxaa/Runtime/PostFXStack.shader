Shader "Hidden/Custom SRP/17 Post FX"
{
    SubShader
    {
        Cull Off ZTest Always ZWrite Off
        HLSLINCLUDE
        #include "Packages/com.unity.render-pipelines.core/ShaderLibrary/Common.hlsl"
        #include "Packages/com.unity.render-pipelines.core/ShaderLibrary/Filtering.hlsl"
        #include "Packages/com.unity.render-pipelines.core/ShaderLibrary/Color.hlsl"
        TEXTURE3D(_ColorGradingLUT);
        float4 _ColorGradingLUTParameters;
        TEXTURE2D(_PostFXSource);
        TEXTURE2D(_PostFXSource2);
        SAMPLER(sampler_linear_clamp);
        float4 _PostFXSource_TexelSize;
        float4 _BloomThreshold;
        float4 _PostFXSourceScaleBias;
        float4 _BloomCameraRect;
        float _BloomIntensity;
        float _BloomBicubicUpsampling;
        int _ToneMappingMode;
        float _FXAALumaInAlpha;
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
        float3 ApplyThreshold(float3 color)
        {
            float brightness = Max3(color.r, color.g, color.b);
            float soft = clamp(brightness + _BloomThreshold.y, 0.0, _BloomThreshold.z);
            soft = soft * soft * _BloomThreshold.w;
            float contribution = max(soft, brightness - _BloomThreshold.x) / max(brightness, 0.00001);
            return color * contribution;
        }
        float4 Prefilter(Varyings input) : SV_TARGET
        {
            return float4(ApplyThreshold(Source(input.uv * _PostFXSourceScaleBias.xy + _PostFXSourceScaleBias.zw)), 1.0);
        }
        float4 PrefilterFireflies(Varyings input) : SV_TARGET
        {
            const float2 offsets[5] = { float2(0, 0), float2(-1, -1), float2(-1, 1), float2(1, -1), float2(1, 1) };
            float3 sum = 0.0;
            float weightSum = 0.0;
            float2 uv = input.uv * _PostFXSourceScaleBias.xy + _PostFXSourceScaleBias.zw;
            for (int i = 0; i < 5; i++)
            {
                float2 position = uv + offsets[i] * _PostFXSource_TexelSize.xy * 2.0;
                position = clamp(position, _BloomCameraRect.zw + _PostFXSource_TexelSize.xy * 0.5,
                    _BloomCameraRect.zw + _BloomCameraRect.xy - _PostFXSource_TexelSize.xy * 0.5);
                float3 color = ApplyThreshold(Source(position));
                float weight = 1.0 / (Luminance(color) + 1.0);
                sum += color * weight;
                weightSum += weight;
            }
            return float4(sum / weightSum, 1.0);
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
        float4 Scatter(Varyings input) : SV_TARGET
        {
            float4 high = SAMPLE_TEXTURE2D_LOD(_PostFXSource2, sampler_linear_clamp, input.uv, 0);
            return float4(lerp(high.rgb, LowResolution(input.uv), _BloomIntensity), high.a);
        }
        float4 ScatterFinal(Varyings input) : SV_TARGET
        {
            float4 high = SAMPLE_TEXTURE2D_LOD(_PostFXSource2, sampler_linear_clamp, input.uv, 0);
            float2 localUV = (input.uv - _BloomCameraRect.zw) / _BloomCameraRect.xy;
            if (any(localUV < 0.0) || any(localUV > 1.0)) return high;
            float3 low = LowResolution(localUV) + high.rgb - ApplyThreshold(high.rgb);
            return float4(lerp(high.rgb, low, _BloomIntensity), high.a);
        }
        float4 StoreFXAALuma(float4 color)
        {
            if (_FXAALumaInAlpha > 0.5)
                color.a = sqrt(Luminance(saturate(color.rgb)));
            return color;
        }
        float4 PrepareFXAA(Varyings input) : SV_TARGET
        {
            return StoreFXAALuma(SAMPLE_TEXTURE2D_LOD(_PostFXSource, sampler_linear_clamp, input.uv, 0));
        }
        float4 ToneMapping(Varyings input) : SV_TARGET
        {
            float4 color = SAMPLE_TEXTURE2D_LOD(_PostFXSource, sampler_linear_clamp, input.uv, 0);
            float2 localUV = (input.uv - _BloomCameraRect.zw) / _BloomCameraRect.xy;
            if (any(localUV < 0.0) || any(localUV > 1.0)) return color;
            float3 coordinate = _ColorGradingLUTParameters.x > 0.5 ?
                saturate(LinearToLogC(max(color.rgb, 0.0))) : saturate(color.rgb);
            color.rgb = ApplyLut3D(TEXTURE3D_ARGS(_ColorGradingLUT, sampler_linear_clamp),
                coordinate, float2(_ColorGradingLUTParameters.y, _ColorGradingLUTParameters.z - 1.0));
            return StoreFXAALuma(color);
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
        Pass
        {
            Name "Bloom firefly prefilter"
            HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex Vertex
            #pragma fragment PrefilterFireflies
            ENDHLSL
        }
        Pass
        {
            Name "Bloom scatter"
            HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex Vertex
            #pragma fragment Scatter
            ENDHLSL
        }
        Pass
        {
            Name "Bloom scatter final"
            HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex Vertex
            #pragma fragment ScatterFinal
            ENDHLSL
        }
        Pass
        {
            Name "Tone mapping"
            HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex Vertex
            #pragma fragment ToneMapping
            ENDHLSL
        }
        Pass
        {
            Name "Prepare FXAA input"
            HLSLPROGRAM
            #pragma vertex Vertex
            #pragma fragment PrepareFXAA
            ENDHLSL
        }
        Pass
        {
            Name "FXAA"
            HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex Vertex
            #pragma fragment ApplyFXAA
            #include "FXAA.hlsl"
            ENDHLSL
        }
    }
}
