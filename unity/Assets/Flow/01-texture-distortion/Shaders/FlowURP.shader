Shader "Flow/Texture Distortion URP"
{
    Properties
    {
        _Color("Color", Color) = (0.12, 0.32, 0.48, 1)
        _MainTex("Albedo", 2D) = "white" {}
        _FlowMap("Flow RG, speed B, noise A", 2D) = "gray" {}
        _DerivHeightMap("Derivative AG, height B", 2D) = "gray" {}
        _UJump("U jump", Range(-0.25, 0.25)) = 0.24
        _VJump("V jump", Range(-0.25, 0.25)) = 0.2083333
        _Tiling("Tiling", Float) = 3
        _Speed("Speed", Float) = 0.5
        _FlowStrength("Flow Strength", Float) = 0.2
        _FlowOffset("Flow Offset", Float) = 0
        _HeightScale("Height Constant", Float) = 0.1
        _HeightScaleModulated("Height Modulated", Float) = 9
        _Smoothness("Smoothness", Range(0,1)) = 0.7
        _FlowTime("Time (-1 uses scene time)", Float) = -1
        _DebugMode("0 water, 1 albedo, 2 flow map", Float) = 0
    }
    SubShader
    {
        Tags { "RenderPipeline"="UniversalPipeline" "RenderType"="Opaque" }
        Pass
        {
            Tags { "LightMode"="UniversalForward" }
            HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex Vert
            #pragma fragment Frag
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl"
            TEXTURE2D(_MainTex); SAMPLER(sampler_MainTex);
            TEXTURE2D(_FlowMap); SAMPLER(sampler_FlowMap);
            TEXTURE2D(_DerivHeightMap); SAMPLER(sampler_DerivHeightMap);
            CBUFFER_START(UnityPerMaterial)
                float4 _Color;
                float _UJump, _VJump, _Tiling, _Speed;
                float _FlowStrength, _FlowOffset, _HeightScale, _HeightScaleModulated;
                float _Smoothness, _FlowTime, _DebugMode;
            CBUFFER_END
            struct Attributes
            {
                float3 positionOS : POSITION;
                float3 normalOS : NORMAL;
                float4 tangentOS : TANGENT;
                float2 uv : TEXCOORD0;
            };
            struct Varyings
            {
                float4 positionCS : SV_POSITION;
                float3 positionWS : TEXCOORD0;
                float3 normalWS : TEXCOORD1;
                float4 tangentWS : TEXCOORD2;
                float2 uv : TEXCOORD3;
            };
            Varyings Vert(Attributes input)
            {
                Varyings output;
                output.positionWS = TransformObjectToWorld(input.positionOS);
                output.positionCS = TransformWorldToHClip(output.positionWS);
                output.normalWS = TransformObjectToWorldNormal(input.normalOS);
                output.tangentWS = float4(TransformObjectToWorldDir(input.tangentOS.xyz), input.tangentOS.w * GetOddNegativeScale());
                output.uv = input.uv;
                return output;
            }
            float3 FlowUVW(float2 uv, float2 flow, float2 jump, float time, bool second)
            {
                float phase = second ? 0.5 : 0;
                float progress = frac(time + phase);
                float3 uvw;
                uvw.xy = (uv - flow * (progress + _FlowOffset)) * _Tiling;
                uvw.xy += phase + (time - progress) * jump;
                uvw.z = 1 - abs(1 - 2 * progress);
                return uvw;
            }
            float3 UnpackDerivativeHeight(float4 data)
            {
                return float3(data.ag * 2 - 1, data.b);
            }
            half4 Frag(Varyings input) : SV_Target
            {
                float4 data = SAMPLE_TEXTURE2D(_FlowMap, sampler_FlowMap, input.uv);
                if (_DebugMode > 1.5) return half4(data.rgb, 1);
                float3 flow = float3(data.rg * 2 - 1, data.b) * _FlowStrength;
                float time = (_FlowTime >= 0 ? _FlowTime : _Time.y) * _Speed + data.a;
                float2 jump = float2(_UJump, _VJump);
                float3 a = FlowUVW(input.uv, flow.xy, jump, time, false);
                float3 b = FlowUVW(input.uv, flow.xy, jump, time, true);
                float3 albedo = SAMPLE_TEXTURE2D(_MainTex, sampler_MainTex, a.xy).rgb * a.z
                    + SAMPLE_TEXTURE2D(_MainTex, sampler_MainTex, b.xy).rgb * b.z;
                if (_DebugMode > 0.5) return half4(albedo, 1);
                float scale = flow.z * _HeightScaleModulated + _HeightScale;
                float3 da = UnpackDerivativeHeight(SAMPLE_TEXTURE2D(_DerivHeightMap, sampler_DerivHeightMap, a.xy)) * (a.z * scale);
                float3 db = UnpackDerivativeHeight(SAMPLE_TEXTURE2D(_DerivHeightMap, sampler_DerivHeightMap, b.xy)) * (b.z * scale);
                float3 normalTS = normalize(float3(-(da.xy + db.xy), 1));
                float3 n = normalize(input.normalWS);
                float3 tangent = normalize(input.tangentWS.xyz);
                float3 bitangent = cross(n, tangent) * input.tangentWS.w;
                InputData lighting = (InputData)0;
                lighting.positionWS = input.positionWS;
                lighting.normalWS = normalize(TransformTangentToWorld(normalTS, half3x3(tangent, bitangent, n)));
                lighting.viewDirectionWS = GetWorldSpaceNormalizeViewDir(input.positionWS);
                lighting.bakedGI = SampleSH(lighting.normalWS);
                lighting.shadowMask = half4(1, 1, 1, 1);
                lighting.normalizedScreenSpaceUV = GetNormalizedScreenSpaceUV(input.positionCS);
                SurfaceData surface = (SurfaceData)0;
                surface.albedo = albedo * _Color.rgb;
                surface.alpha = 1;
                surface.occlusion = 1;
                surface.smoothness = _Smoothness;
                surface.normalTS = normalTS;
                return UniversalFragmentPBR(lighting, surface);
            }
            ENDHLSL
        }
    }
}
