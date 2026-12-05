Shader "CSharpLearn/Flow/02 Directional Flow"
{
    Properties
    {
        _Color ("Water Color", Color) = (0.08, 0.5, 0.6, 1)
        [NoScaleOffset] _MainTex ("Derivative AG Height B", 2D) = "gray" {}
        [NoScaleOffset] _FlowMap ("Direction RG Speed B", 2D) = "gray" {}
        [Toggle(_DUAL_GRID)] _DualGrid ("Dual Grid", Float) = 1
        _Tiling ("Tiling Constant", Float) = 3
        _TilingModulated ("Tiling Modulated", Float) = 50
        _GridResolution ("Grid Resolution", Float) = 10
        _Speed ("Speed", Float) = 1
        _FlowStrength ("Flow Strength", Float) = 0.1
        _HeightScale ("Height Constant", Float) = 0.25
        _HeightScaleModulated ("Height Modulated", Float) = 0.75
        _Smoothness ("Smoothness", Range(0,1)) = 0.8
        _Metallic ("Metallic", Range(0,1)) = 0
        _ManualTime ("Manual Time (-1 uses clock)", Float) = -1
        _DebugMode ("Debug 0 Lit 1 Weights 2 Direction", Float) = 0
    }
    SubShader
    {
        Tags { "RenderPipeline"="UniversalPipeline" "RenderType"="Opaque" "Queue"="Geometry" }
        Pass
        {
            Tags { "LightMode"="UniversalForward" }
            HLSLPROGRAM
            #pragma vertex Vert
            #pragma fragment Frag
            #pragma target 3.0
            #pragma shader_feature_local _DUAL_GRID
            #pragma multi_compile _ _MAIN_LIGHT_SHADOWS _MAIN_LIGHT_SHADOWS_CASCADE _MAIN_LIGHT_SHADOWS_SCREEN
            #pragma multi_compile_fragment _ _SHADOWS_SOFT
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl"
            TEXTURE2D(_MainTex); SAMPLER(sampler_MainTex);
            TEXTURE2D(_FlowMap); SAMPLER(sampler_FlowMap);
            CBUFFER_START(UnityPerMaterial)
            float4 _Color;
            float _Tiling, _TilingModulated, _GridResolution, _Speed, _FlowStrength;
            float _HeightScale, _HeightScaleModulated, _Smoothness, _Metallic;
            float _ManualTime, _DebugMode, _DualGrid;
            CBUFFER_END
            struct Attributes { float4 positionOS : POSITION; float3 normalOS : NORMAL; float4 tangentOS : TANGENT; float2 uv : TEXCOORD0; };
            struct Varyings { float4 positionCS : SV_POSITION; float3 positionWS : TEXCOORD0; float3 normalWS : TEXCOORD1; float4 tangentWS : TEXCOORD2; float2 uv : TEXCOORD3; };
            Varyings Vert(Attributes input)
            {
                Varyings output;
                output.positionWS = TransformObjectToWorld(input.positionOS.xyz);
                output.positionCS = TransformWorldToHClip(output.positionWS);
                output.normalWS = TransformObjectToWorldNormal(input.normalOS);
                output.tangentWS = float4(TransformObjectToWorldDir(input.tangentOS.xyz), input.tangentOS.w * GetOddNegativeScale());
                output.uv = input.uv;
                return output;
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
                float2 shift = (1 - cell) * 0.5 - secondGrid * 0.25;
                float2 offset = cell * 0.5 + secondGrid * 0.25;
                float2 center = (floor(uv * _GridResolution + offset) + shift) / _GridResolution;
                float3 flow = SAMPLE_TEXTURE2D(_FlowMap, sampler_FlowMap, center).rgb;
                flow.xy = flow.xy * 2 - 1;
                flow.z *= _FlowStrength;
                float2x2 rotation;
                float2 sampleUV = DirectionalUV(uv + offset, flow, flow.z * _TilingModulated + _Tiling, time, rotation);
                float3 dh = SAMPLE_TEXTURE2D(_MainTex, sampler_MainTex, sampleUV).agb;
                dh.xy = dh.xy * 2 - 1;
                dh.xy = mul(rotation, dh.xy);
                return dh * (flow.z * _HeightScaleModulated + _HeightScale);
            }
            float4 Weights(float2 uv, float secondGrid)
            {
                float2 t = abs(2 * frac(uv * _GridResolution + secondGrid * 0.25) - 1);
                return float4((1-t.x)*(1-t.y), t.x*(1-t.y), (1-t.x)*t.y, t.x*t.y);
            }
            float3 FlowGrid(float2 uv, float time, float secondGrid)
            {
                float4 w = Weights(uv, secondGrid);
                return FlowCell(uv, float2(0,0), time, secondGrid) * w.x
                    + FlowCell(uv, float2(1,0), time, secondGrid) * w.y
                    + FlowCell(uv, float2(0,1), time, secondGrid) * w.z
                    + FlowCell(uv, float2(1,1), time, secondGrid) * w.w;
            }
            half4 Frag(Varyings input) : SV_Target
            {
                if (_DebugMode > 1.5) return half4(SAMPLE_TEXTURE2D(_FlowMap, sampler_FlowMap, input.uv).rgb, 1);
                if (_DebugMode > 0.5) return half4(Weights(input.uv, 0).xyz, 1);
                float time = (_ManualTime < 0 ? _Time.y : _ManualTime) * _Speed;
                float3 dh = FlowGrid(input.uv, time, 0);
                #if defined(_DUAL_GRID)
                dh = (dh + FlowGrid(input.uv, time, 1)) * 0.5;
                #endif
                float3 normalTS = normalize(float3(-dh.xy, 1));
                float3 tangent = normalize(input.tangentWS.xyz);
                float3 normal = normalize(input.normalWS);
                float3 bitangent = cross(normal, tangent) * input.tangentWS.w;
                InputData data = (InputData)0;
                data.positionWS = input.positionWS;
                data.normalWS = normalize(tangent * normalTS.x + bitangent * normalTS.y + normal * normalTS.z);
                data.viewDirectionWS = GetWorldSpaceNormalizeViewDir(input.positionWS);
                data.shadowCoord = TransformWorldToShadowCoord(input.positionWS);
                data.bakedGI = SampleSH(data.normalWS);
                data.normalizedScreenSpaceUV = GetNormalizedScreenSpaceUV(input.positionCS);
                data.shadowMask = half4(1,1,1,1);
                SurfaceData surface = (SurfaceData)0;
                surface.albedo = dh.z * dh.z * _Color.rgb;
                surface.metallic = _Metallic;
                surface.smoothness = _Smoothness;
                surface.normalTS = normalTS;
                surface.occlusion = 1;
                surface.alpha = 1;
                return UniversalFragmentPBR(data, surface);
            }
            ENDHLSL
        }
    }
}
