// Catlike Coding Cube Sphere coordinate projection adapted for URP. MIT-0.
Shader "Custom/Mesh Basics/Cube Sphere Deform Grid"
{
    Properties
    {
        _BaseMap ("Grid", 2D) = "white" {}
        _BaseColor ("Face Color", Color) = (1,1,1,1)
        _Smoothness ("Smoothness", Range(0,1)) = 0.25
        [KeywordEnum(X,Y,Z)] _Faces ("Faces", Float) = 2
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
            #pragma shader_feature_local _FACES_X _FACES_Y _FACES_Z
            #pragma multi_compile _ _MAIN_LIGHT_SHADOWS _MAIN_LIGHT_SHADOWS_CASCADE _MAIN_LIGHT_SHADOWS_SCREEN
            #pragma multi_compile _ _ADDITIONAL_LIGHTS_VERTEX _ADDITIONAL_LIGHTS
            #pragma multi_compile _ _CLUSTER_LIGHT_LOOP
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl"
            TEXTURE2D(_BaseMap);
            SAMPLER(sampler_BaseMap);
            CBUFFER_START(UnityPerMaterial)
                float4 _BaseMap_ST, _BaseColor;
                float _Smoothness, _Faces;
            CBUFFER_END
            struct Attributes
            {
                float4 positionOS : POSITION;
                float3 normalOS : NORMAL;
                float4 color : COLOR;
            };
            struct Varyings
            {
                float4 positionCS : SV_POSITION;
                float3 positionWS : TEXCOORD0;
                float3 normalWS : TEXCOORD1;
                float2 uv : TEXCOORD2;
            };
            Varyings Vert(Attributes v)
            {
                Varyings o;
                VertexPositionInputs p = GetVertexPositionInputs(v.positionOS.xyz);
                o.positionCS = p.positionCS;
                o.positionWS = p.positionWS;
                o.normalWS = TransformObjectToWorldNormal(v.normalOS);
                #if defined(_FACES_X)
                    o.uv = v.color.yz * 255;
                #elif defined(_FACES_Y)
                    o.uv = v.color.xz * 255;
                #else
                    o.uv = v.color.xy * 255;
                #endif
                o.uv = o.uv * _BaseMap_ST.xy + _BaseMap_ST.zw;
                return o;
            }
            half4 Frag(Varyings v) : SV_Target
            {
                InputData input = (InputData)0;
                input.positionWS = v.positionWS;
                input.normalWS = normalize(v.normalWS);
                input.viewDirectionWS = GetWorldSpaceNormalizeViewDir(v.positionWS);
                input.shadowCoord = TransformWorldToShadowCoord(v.positionWS);
                input.bakedGI = SampleSH(input.normalWS);
                input.shadowMask = half4(1,1,1,1);
                input.normalizedScreenSpaceUV = GetNormalizedScreenSpaceUV(v.positionCS);
                SurfaceData surface = (SurfaceData)0;
                surface.albedo = SAMPLE_TEXTURE2D(_BaseMap, sampler_BaseMap, v.uv).rgb * _BaseColor.rgb;
                surface.smoothness = _Smoothness;
                surface.occlusion = 1;
                surface.alpha = 1;
                return UniversalFragmentPBR(input, surface);
            }
            ENDHLSL
        }
    }
}
