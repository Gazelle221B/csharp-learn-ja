Shader "Custom SRP/16 Particles/Unlit"
{
    Properties
    {
        [KeywordEnum(On, Clip, Dither, Off)] _Shadows ("Shadows", Float) = 0
        [HDR] _BaseColor ("Color", Color) = (1,1,1,1)
        _BaseMap ("Texture", 2D) = "white" {}
        [HideInInspector] _MainTex ("Lightmapper texture", 2D) = "white" {}
        [HideInInspector] _Color ("Lightmapper color", Color) = (1,1,1,1)
        [Toggle(_VERTEX_COLORS)] _VertexColors ("Vertex colors", Float) = 0
        [Toggle(_FLIPBOOK_BLENDING)] _FlipbookBlending ("Flipbook blending", Float) = 0
        [Toggle(_NEAR_FADE)] _NearFade ("Near fade", Float) = 0
        _NearFadeDistance ("Near fade distance", Range(0,10)) = 1
        _NearFadeRange ("Near fade range", Range(0.01,10)) = 1
        [Toggle(_SOFT_PARTICLES)] _SoftParticles ("Soft particles", Float) = 0
        _SoftParticlesDistance ("Soft particles distance", Range(0,10)) = 0
        _SoftParticlesRange ("Soft particles range", Range(0.01,10)) = 1
        [Toggle(_DISTORTION)] _Distortion ("Distortion", Float) = 0
        [NoScaleOffset] _DistortionMap ("Distortion normal map", 2D) = "bump" {}
        _DistortionStrength ("Distortion strength", Range(0,0.2)) = 0.1
        _DistortionBlend ("Distortion blend", Range(0,1)) = 0.1
        [Toggle(_CLIPPING)] _Clipping ("Alpha clipping", Float) = 0
        [Toggle(_PREMULTIPLY_ALPHA)] _PremultiplyAlpha ("Premultiply alpha", Float) = 0
        _Cutoff ("Alpha cutoff", Range(0,1)) = 0.5
        [Enum(UnityEngine.Rendering.BlendMode)] _SrcBlend ("Source blend", Float) = 5
        [Enum(UnityEngine.Rendering.BlendMode)] _DstBlend ("Destination blend", Float) = 10
        [Toggle] _ZWrite ("Write depth", Float) = 0
    }
    SubShader
    {
        Tags { "RenderType"="Transparent" "Queue"="Transparent" }
        Pass
        {
            Tags { "LightMode"="SRPDefaultUnlit" }
            Blend [_SrcBlend] [_DstBlend], One OneMinusSrcAlpha
            ZWrite [_ZWrite]
            Cull Off
            HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex ParticleVertex
            #pragma fragment ParticleFragment
            #pragma multi_compile_instancing
            #pragma shader_feature_local _VERTEX_COLORS
            #pragma shader_feature_local _FLIPBOOK_BLENDING
            #pragma shader_feature_local _NEAR_FADE
            #pragma shader_feature_local _SOFT_PARTICLES
            #pragma shader_feature_local _DISTORTION
            #pragma shader_feature_local _CLIPPING
            #pragma shader_feature_local _PREMULTIPLY_ALPHA
            #include "Packages/com.unity.render-pipelines.core/ShaderLibrary/Common.hlsl"
            #define CUSTOM_UNLIT
            #include "ShaderInput.hlsl"
            #include "ParticlePass.hlsl"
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
            #pragma instancing_options lodfade
            #pragma multi_compile _ LOD_FADE_CROSSFADE
            #pragma shader_feature_local _SHADOWS_CLIP _SHADOWS_DITHER
            #define CUSTOM_UNLIT
            #include "ShadowCasterPass.hlsl"
            ENDHLSL
        }
    }
    CustomEditor "CSharpLearn.CustomSRP.RenderScale.Editor.CustomShaderGUI"
}
