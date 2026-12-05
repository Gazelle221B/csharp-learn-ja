Shader "CSharpLearn/Flow/LookingThroughWater"
{
    Properties
    {
        _BaseColor ("Surface Color and Opacity", Color) = (0.15, 0.32, 0.43, 0.18)
        _FlowMap ("Flow Direction and Phase", 2D) = "gray" {}
        _DerivativeMap ("Slopes RG and Height B", 2D) = "gray" {}
        _Albedo ("Surface Pattern", 2D) = "white" {}
        _FlowTime ("Flow Time", Float) = 0
        _FlowStrength ("Flow Strength", Float) = 0.2
        _HeightScale ("Ripple Height", Float) = 0.25
        _WaterFogColor ("Water Fog Color", Color) = (0.08, 0.3, 0.42, 1)
        _WaterFogDensity ("Water Fog Density", Range(0,2)) = 0.15
        _RefractionStrength ("Refraction Strength", Range(0,1)) = 0.25
        _Directional ("Directional Grid", Float) = 0
        _DebugDepth ("Show Water Depth", Float) = 0
        _Smoothness ("Smoothness", Range(0,1)) = 0.6
    }
    SubShader
    {
        Tags { "RenderPipeline"="UniversalPipeline" "RenderType"="Transparent" "Queue"="Transparent" }
        Pass
        {
            Name "Water"
            Tags { "LightMode"="UniversalForward" }
            ZWrite Off
            Cull Back
            // 背景を下で一度合成済みなので、計算した最終色を置きます。
            Blend One Zero
            HLSLPROGRAM
            #pragma vertex Vert
            #pragma fragment Frag
            #pragma target 3.0
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl"
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/DeclareDepthTexture.hlsl"
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/DeclareOpaqueTexture.hlsl"
            TEXTURE2D(_FlowMap); SAMPLER(sampler_FlowMap);
            TEXTURE2D(_DerivativeMap); SAMPLER(sampler_DerivativeMap);
            TEXTURE2D(_Albedo); SAMPLER(sampler_Albedo);
            CBUFFER_START(UnityPerMaterial)
                float4 _BaseColor, _WaterFogColor;
                float _FlowTime, _FlowStrength, _HeightScale;
                float _WaterFogDensity, _RefractionStrength, _Directional, _DebugDepth, _Smoothness;
            CBUFFER_END
            struct Attributes { float4 positionOS : POSITION; float2 uv : TEXCOORD0; };
            struct Varyings
            {
                float4 positionCS : SV_POSITION;
                float3 positionWS : TEXCOORD0;
                float2 uv : TEXCOORD1;
                float4 screen : TEXCOORD2;
            };
            Varyings Vert(Attributes input)
            {
                Varyings output;
                output.positionWS = TransformObjectToWorld(input.positionOS.xyz);
                output.positionCS = TransformWorldToHClip(output.positionWS);
                output.screen = ComputeScreenPos(output.positionCS);
                output.uv = input.uv;
                return output;
            }
            float3 Derivatives(float2 uv)
            {
                float3 value = SAMPLE_TEXTURE2D(_DerivativeMap, sampler_DerivativeMap, uv).rgb;
                value.xy = value.xy * 2 - 1;
                return value;
            }
            float3 FlowUVW(float2 uv, float2 flow, float time, bool second)
            {
                float phase = second ? 0.5 : 0;
                float progress = frac(time + phase);
                float3 uvw;
                uvw.xy = (uv - flow * progress) * 3;
                uvw.xy += phase + (time - progress) * float2(0.24, 0.2083333);
                uvw.z = 1 - abs(1 - 2 * progress);
                return uvw;
            }
            float3 Distortion(float2 uv, out float3 albedo)
            {
                float4 flow = SAMPLE_TEXTURE2D(_FlowMap, sampler_FlowMap, uv);
                float2 flowVector = (flow.rg * 2 - 1) * _FlowStrength;
                float time = _FlowTime + flow.a;
                float3 a = FlowUVW(uv, flowVector, time, false);
                float3 b = FlowUVW(uv, flowVector, time, true);
                albedo = SAMPLE_TEXTURE2D(_Albedo, sampler_Albedo, a.xy).rgb * a.z
                    + SAMPLE_TEXTURE2D(_Albedo, sampler_Albedo, b.xy).rgb * b.z;
                float3 dh = Derivatives(a.xy) * a.z + Derivatives(b.xy) * b.z;
                dh *= flow.b * _FlowStrength * 9 + 0.1;
                return dh;
            }
            float2 DirectionalUV(float2 uv, float3 flow, float tiling, float time, out float2x2 rotation)
            {
                float2 direction = dot(flow.xy, flow.xy) > 0.000001 ? normalize(flow.xy) : float2(0, 1);
                rotation = float2x2(direction.y, direction.x, -direction.x, direction.y);
                uv = mul(float2x2(direction.y, -direction.x, direction.x, direction.y), uv);
                uv.y -= time * flow.z;
                return uv * tiling;
            }
            float3 FlowCell(float2 uv, float2 cell, float time, float secondGrid)
            {
                const float resolution = 10;
                float2 shift = (1 - cell) * 0.5 - secondGrid * 0.25;
                float2 offset = cell * 0.5 + secondGrid * 0.25;
                float2 center = (floor(uv * resolution + offset) + shift) / resolution;
                float3 flow = SAMPLE_TEXTURE2D(_FlowMap, sampler_FlowMap, center).rgb;
                flow.xy = flow.xy * 2 - 1;
                flow.z *= _FlowStrength;
                float2x2 rotation;
                float2 sampleUV = DirectionalUV(uv + offset, flow, flow.z * 50 + 3, time, rotation);
                float3 dh = Derivatives(sampleUV);
                dh.xy = mul(rotation, dh.xy);
                return dh * (flow.z * 0.75 + _HeightScale);
            }
            float3 FlowGrid(float2 uv, float time, float secondGrid)
            {
                float2 t = abs(2 * frac(uv * 10 + secondGrid * 0.25) - 1);
                float4 w = float4((1-t.x)*(1-t.y), t.x*(1-t.y), (1-t.x)*t.y, t.x*t.y);
                return FlowCell(uv, float2(0,0), time, secondGrid) * w.x
                    + FlowCell(uv, float2(1,0), time, secondGrid) * w.y
                    + FlowCell(uv, float2(0,1), time, secondGrid) * w.z
                    + FlowCell(uv, float2(1,1), time, secondGrid) * w.w;
            }
            float2 AlignTexel(float2 uv)
            {
                return (floor(uv * _ScaledScreenParams.xy) + 0.5) / _ScaledScreenParams.xy;
            }
            float EyeDepth(float2 uv)
            {
                float raw = SampleSceneDepth(uv);
                // 透視投影と平行投影の両方でカメラ前方の長さへ変換します。
                if (unity_OrthoParams.w > 0.5)
                {
                    #if UNITY_REVERSED_Z
                        raw = 1 - raw;
                    #endif
                    return lerp(_ProjectionParams.y, _ProjectionParams.z, raw);
                }
                return LinearEyeDepth(raw, _ZBufferParams);
            }
            float3 ColorBelowWater(Varyings input, float3 normalTS)
            {
                float2 originalUV = input.screen.xy / input.screen.w;
                float surfaceDepth = -TransformWorldToView(input.positionWS).z;
                float2 offset = normalTS.xy * _RefractionStrength;
                offset.y *= _ScaledScreenParams.x / _ScaledScreenParams.y;
                // 原文と同じく透視除算前にずらし、浅い所はずれを小さくします。
                float2 uv = AlignTexel(originalUV + offset / input.screen.w);
                float difference = EyeDepth(uv) - surfaceDepth;
                offset *= saturate(difference);
                uv = AlignTexel(originalUV + offset / input.screen.w);
                difference = max(0, EyeDepth(uv) - surfaceDepth);
                float visibility = exp2(-_WaterFogDensity * difference);
                return lerp(_WaterFogColor.rgb, SampleSceneColor(uv), visibility);
            }
            half4 Frag(Varyings input) : SV_Target
            {
                if (_DebugDepth > 0.5)
                {
                    float depth = EyeDepth(input.screen.xy / input.screen.w)
                        + TransformWorldToView(input.positionWS).z;
                    return half4((max(0, depth) / 10).xxx, 1);
                }
                float3 albedo;
                float3 dh = Distortion(input.uv, albedo);
                if (_Directional > 0.5)
                {
                    dh = (FlowGrid(input.uv, _FlowTime, 0) + FlowGrid(input.uv, _FlowTime, 1)) * 0.5;
                    albedo = dh.z * dh.z;
                }
                float3 normalTS = normalize(float3(-dh.xy, 1));
                // Quadの接線と従法線をワールドへ運びます。
                float3 tangent = normalize(TransformObjectToWorldDir(float3(1,0,0)));
                float3 bitangent = normalize(TransformObjectToWorldDir(float3(0,1,0)));
                float3 normal = normalize(TransformObjectToWorldNormal(float3(0,0,-1)));
                float3 normalWS = normalize(tangent * normalTS.x + bitangent * normalTS.y + normal * normalTS.z);
                InputData data = (InputData)0;
                data.positionWS = input.positionWS;
                data.normalWS = normalWS;
                data.viewDirectionWS = GetWorldSpaceNormalizeViewDir(input.positionWS);
                data.bakedGI = SampleSH(normalWS);
                data.normalizedScreenSpaceUV = GetNormalizedScreenSpaceUV(input.positionCS);
                data.shadowMask = half4(1,1,1,1);
                SurfaceData surface = (SurfaceData)0;
                surface.albedo = _BaseColor.rgb * albedo * _BaseColor.a;
                surface.smoothness = _Smoothness;
                surface.occlusion = 1;
                surface.alpha = 1;
                surface.normalTS = normalTS;
                surface.emission = ColorBelowWater(input, normalTS) * (1 - _BaseColor.a);
                half4 color = UniversalFragmentPBR(data, surface);
                color.a = 1;
                return color;
            }
            ENDHLSL
        }
    }
}
