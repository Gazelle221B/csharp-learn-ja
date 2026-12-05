Shader "ProceduralMeshes/TriangleGrid/Ripple URP"
{
    Properties
    {
        _BaseMap("Base Map", 2D) = "white" {}
        _BaseColor("Base Color", Color) = (0.25, 0.65, 0.85, 1)
        [Normal] _NormalMap("Normal Map", 2D) = "bump" {}
        [Toggle(_RIPPLE)] _Ripple("Ripple", Float) = 1
        _RippleOrigin("Ripple Origin", Vector) = (0, 0, 0, 0)
        _RipplePeriod("Ripple Period", Range(0.1, 5)) = 3
        _RippleSpeed("Ripple Speed", Range(0, 1)) = 0.1
        _RippleAmplitude("Ripple Amplitude", Range(0, 0.5)) = 0.1
        _Smoothness("Smoothness", Range(0, 1)) = 0.35
        _RippleTime("Time (-1 uses scene time)", Float) = -1
    }
    SubShader
    {
        Tags { "RenderPipeline" = "UniversalPipeline" "RenderType" = "Opaque" }
        Pass
        {
            Name "ForwardLit"
            Tags { "LightMode" = "UniversalForward" }
            HLSLPROGRAM
            #pragma vertex Vert
            #pragma fragment Frag
            #pragma shader_feature_local _RIPPLE
            #pragma multi_compile _ _MAIN_LIGHT_SHADOWS _MAIN_LIGHT_SHADOWS_CASCADE _MAIN_LIGHT_SHADOWS_SCREEN
            #pragma multi_compile_fragment _ _SHADOWS_SOFT
            #pragma multi_compile _ _ADDITIONAL_LIGHTS
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl"
            #include "ProceduralMesh.hlsl"
            TEXTURE2D(_BaseMap); SAMPLER(sampler_BaseMap);
            TEXTURE2D(_NormalMap); SAMPLER(sampler_NormalMap);
            CBUFFER_START(UnityPerMaterial)
                float4 _BaseMap_ST;
                float4 _BaseColor;
                float4 _RippleOrigin;
                float _RipplePeriod, _RippleSpeed, _RippleAmplitude, _RippleTime;
                float _Smoothness, _Ripple;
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
                #if defined(_RIPPLE)
                    Ripple_float(input.positionOS, _RippleOrigin.xyz,
                        _RipplePeriod, _RippleSpeed, _RippleAmplitude,
                        _RippleTime >= 0.0 ? _RippleTime : _Time.y,
                        input.positionOS, input.normalOS, input.tangentOS.xyz);
                #endif
                output.positionWS = TransformObjectToWorld(input.positionOS);
                output.positionCS = TransformWorldToHClip(output.positionWS);
                output.normalWS = TransformObjectToWorldNormal(input.normalOS);
                output.tangentWS = float4(TransformObjectToWorldDir(input.tangentOS.xyz),
                    input.tangentOS.w * GetOddNegativeScale());
                output.uv = TRANSFORM_TEX(input.uv, _BaseMap);
                return output;
            }
            half4 Frag(Varyings input) : SV_Target
            {
                float3 normalWS = normalize(input.normalWS);
                float3 tangentWS = normalize(input.tangentWS.xyz);
                float3 bitangentWS = cross(normalWS, tangentWS) * input.tangentWS.w;
                half3 normalTS = UnpackNormal(SAMPLE_TEXTURE2D(_NormalMap, sampler_NormalMap, input.uv));
                InputData lighting = (InputData)0;
                lighting.positionWS = input.positionWS;
                lighting.normalWS = normalize(TransformTangentToWorld(normalTS,
                    half3x3(tangentWS, bitangentWS, normalWS)));
                lighting.viewDirectionWS = GetWorldSpaceNormalizeViewDir(input.positionWS);
                lighting.shadowCoord = TransformWorldToShadowCoord(input.positionWS);
                lighting.bakedGI = SampleSH(lighting.normalWS);
                lighting.normalizedScreenSpaceUV = GetNormalizedScreenSpaceUV(input.positionCS);
                lighting.shadowMask = half4(1, 1, 1, 1);
                SurfaceData surface = (SurfaceData)0;
                surface.albedo = SAMPLE_TEXTURE2D(_BaseMap, sampler_BaseMap, input.uv).rgb * _BaseColor.rgb;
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
