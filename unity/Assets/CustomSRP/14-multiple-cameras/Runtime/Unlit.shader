Shader "Custom SRP/14 Unlit"
{
    Properties
    {
        [KeywordEnum(On, Clip, Dither, Off)] _Shadows ("Shadows", Float) = 0
        [HDR] _BaseColor ("Color", Color) = (1,1,1,1)
        _BaseMap ("Texture", 2D) = "white" {}
        [HideInInspector] _MainTex ("Lightmapper texture", 2D) = "white" {}
        [HideInInspector] _Color ("Lightmapper color", Color) = (1,1,1,1)
        [Toggle(_CLIPPING)] _Clipping ("Alpha clipping", Float) = 0
        [Toggle(_PREMULTIPLY_ALPHA)] _PremultiplyAlpha ("Premultiply alpha", Float) = 0
        _Cutoff ("Alpha cutoff", Range(0,1)) = 0.5
        [Enum(UnityEngine.Rendering.BlendMode)] _SrcBlend ("Source blend", Float) = 1
        [Enum(UnityEngine.Rendering.BlendMode)] _DstBlend ("Destination blend", Float) = 0
        [Toggle] _ZWrite ("Write depth", Float) = 1
    }
    SubShader
    {
        Tags { "RenderType"="Opaque" }
        Pass
        {
            Tags { "LightMode"="SRPDefaultUnlit" }
            Blend [_SrcBlend] [_DstBlend], One OneMinusSrcAlpha
            ZWrite [_ZWrite]
            HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex Vertex
            #pragma fragment Fragment
            #pragma multi_compile_instancing
            #pragma instancing_options lodfade renderinglayer
            #pragma multi_compile _ LOD_FADE_CROSSFADE
            #pragma shader_feature_local _CLIPPING
            #pragma shader_feature_local _PREMULTIPLY_ALPHA
            #include "Packages/com.unity.render-pipelines.core/ShaderLibrary/Common.hlsl"
            #define CUSTOM_UNLIT
            #include "ShaderInput.hlsl"
            #include "LOD.hlsl"
            struct Attributes {
                float3 positionOS : POSITION;
                float2 uv : TEXCOORD0;
                UNITY_VERTEX_INPUT_INSTANCE_ID
            };
            struct Varyings {
                float4 positionCS : SV_POSITION;
                float2 uv : TEXCOORD0;
                UNITY_VERTEX_INPUT_INSTANCE_ID
            };
            Varyings Vertex(Attributes input)
            {
                UNITY_SETUP_INSTANCE_ID(input);
                Varyings output;
                UNITY_TRANSFER_INSTANCE_ID(input, output);
                output.positionCS = mul(unity_MatrixVP, mul(UNITY_MATRIX_M, float4(input.positionOS, 1)));
                float4 st = UNITY_ACCESS_INSTANCED_PROP(UnityPerMaterial, _BaseMap_ST);
                output.uv = input.uv * st.xy + st.zw;
                return output;
            }
            float4 Fragment(Varyings input) : SV_TARGET
            {
                UNITY_SETUP_INSTANCE_ID(input);
                ClipLOD(input.positionCS.xy, unity_LODFade.x);
                float4 color = SAMPLE_TEXTURE2D(_BaseMap, sampler_BaseMap, input.uv) *
                    UNITY_ACCESS_INSTANCED_PROP(UnityPerMaterial, _BaseColor);
                #if defined(_CLIPPING)
                    clip(color.a - UNITY_ACCESS_INSTANCED_PROP(UnityPerMaterial, _Cutoff));
                #endif
                #if defined(_PREMULTIPLY_ALPHA)
                    color.rgb *= color.a;
                #endif
                color.a = FinalAlpha(color.a);
                return color;
            }
            ENDHLSL
        }
        Pass
        {
            Name "ShadowCaster"
            Tags { "LightMode"="ShadowCaster" }
            ColorMask 0
            ZWrite On
            HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex ShadowVertex
            #pragma fragment ShadowFragment
            #pragma multi_compile_instancing
            #pragma instancing_options lodfade renderinglayer
            #pragma multi_compile _ LOD_FADE_CROSSFADE
            #pragma shader_feature_local _SHADOWS_CLIP _SHADOWS_DITHER
            #define CUSTOM_UNLIT
            #include "ShadowCasterPass.hlsl"
            ENDHLSL
        }
        Pass
        {
            Name "Meta"
            Tags { "LightMode"="Meta" }
            Cull Off
            HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex MetaVertex
            #pragma fragment MetaFragment
            #include "Packages/com.unity.render-pipelines.core/ShaderLibrary/Common.hlsl"
            #define CUSTOM_UNLIT
            #include "ShaderInput.hlsl"
            #include "LOD.hlsl"
            #include "MetaPass.hlsl"
            ENDHLSL
        }
    }
    CustomEditor "CSharpLearn.CustomSRP.MultipleCameras.Editor.CustomShaderGUI"
}
