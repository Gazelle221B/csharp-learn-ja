// Adapted from Jasper Flick, Catlike Coding Rendering 12. Code license: MIT-0.
Shader "Custom/Rendering/12 Semitransparent Shadows"
{
    Properties
    {
        _Tint ("Tint", Color) = (1, 1, 1, 1)
        _MainTex ("Albedo", 2D) = "white" {}
        // α がこれより小さい所を切り抜きます（Cutout と、Fade・Transparent の切り抜きの影で使います）。
        _Cutoff ("Alpha Cutoff", Range(0, 1)) = 0.5
        [NoScaleOffset] _NormalMap ("Normals", 2D) = "bump" {}
        _BumpScale ("Bump Scale", Float) = 1
        [NoScaleOffset] _MetallicMap ("Metallic", 2D) = "white" {}
        [Gamma] _Metallic ("Metallic", Range(0, 1)) = 0
        _Smoothness ("Smoothness", Range(0, 1)) = 0.5
        [NoScaleOffset] _OcclusionMap ("Occlusion", 2D) = "white" {}
        _OcclusionStrength ("Occlusion Strength", Range(0, 1)) = 1
        [NoScaleOffset] _EmissionMap ("Emission", 2D) = "black" {}
        [HDR] _EmissionColor ("Emission", Color) = (0, 0, 0, 1)
        [NoScaleOffset] _DetailMask ("Detail Mask", 2D) = "white" {}
        _DetailTex ("Detail Albedo", 2D) = "gray" {}
        [NoScaleOffset] _DetailNormalMap ("Detail Normals", 2D) = "bump" {}
        _DetailBumpScale ("Detail Bump Scale", Float) = 1
        [Toggle(_RECEIVE_SHADOWS_OFF)] _ReceiveShadowsOff ("Receive Shadows Off", Float) = 0
        [KeywordEnum(URP, Manual, Off)] _Reflections ("Reflections", Float) = 0
        // 色の混ぜ方と深さの書き込みです。描画モードに合わせてインスペクターが書き換えるので、欄は隠します。
        // 既定は不透明（One Zero：自分の色だけ、深さを書く）です。
        [HideInInspector] _SrcBlend ("_SrcBlend", Float) = 1
        [HideInInspector] _DstBlend ("_DstBlend", Float) = 0
        [HideInInspector] _ZWrite ("_ZWrite", Float) = 1
    }

    SubShader
    {
        // Queue と RenderType は不透明のときの値です。ほかの描画モードでは、マテリアルの側で上書きします。
        Tags { "RenderPipeline" = "UniversalPipeline" "RenderType" = "Opaque" "Queue" = "Geometry" }

        Pass
        {
            Name "UniversalForward"
            Tags { "LightMode" = "UniversalForward" }

            // 画面の色 = 自分の色 × _SrcBlend ＋ 後ろの色 × _DstBlend です。
            Blend [_SrcBlend] [_DstBlend]
            ZWrite [_ZWrite]

            HLSLPROGRAM
            #pragma vertex MyVertexProgram
            #pragma fragment MyFragmentProgram
            #pragma multi_compile _ _MAIN_LIGHT_SHADOWS _MAIN_LIGHT_SHADOWS_CASCADE
            #pragma multi_compile _ _ADDITIONAL_LIGHTS
            #pragma multi_compile_fragment _ _ADDITIONAL_LIGHT_SHADOWS
            #pragma multi_compile_fragment _ _SHADOWS_SOFT _SHADOWS_SOFT_LOW _SHADOWS_SOFT_MEDIUM _SHADOWS_SOFT_HIGH
            #pragma multi_compile _ _CLUSTER_LIGHT_LOOP
            #pragma multi_compile_fragment _ _LIGHT_COOKIES
            #pragma multi_compile_fragment _ _REFLECTION_PROBE_BLENDING
            #pragma multi_compile_fragment _ _REFLECTION_PROBE_BOX_PROJECTION
            #pragma multi_compile_fragment _ _REFLECTION_PROBE_ATLAS
            #pragma multi_compile_fragment _ REFLECTION_PROBE_ROTATION
            #pragma multi_compile_local _ _RECEIVE_SHADOWS_OFF
            #pragma multi_compile_local_fragment _REFLECTIONS_URP _REFLECTIONS_MANUAL _REFLECTIONS_OFF
            // 描画モードのキーワードです。Opaque はどれもオフです。
            #pragma shader_feature_local_fragment _ _RENDERING_CUTOUT _RENDERING_FADE _RENDERING_TRANSPARENT
            #pragma shader_feature_local_fragment _NORMAL_MAP
            #pragma shader_feature_local_fragment _METALLIC_MAP
            #pragma shader_feature_local_fragment _ _SMOOTHNESS_ALBEDO _SMOOTHNESS_METALLIC
            #pragma shader_feature_local_fragment _OCCLUSION_MAP
            #pragma shader_feature_local_fragment _EMISSION_MAP
            #pragma shader_feature_local_fragment _DETAIL_MASK
            #pragma shader_feature_local_fragment _DETAIL_ALBEDO_MAP
            #pragma shader_feature_local_fragment _DETAIL_NORMAL_MAP

            #define BINORMAL_PER_FRAGMENT

            #include "MyLighting.hlsl"
            ENDHLSL
        }

        Pass
        {
            Name "ShadowCaster"
            Tags { "LightMode" = "ShadowCaster" }

            ZWrite On
            ZTest LEqual
            ColorMask 0
            Cull Back

            HLSLPROGRAM
            #pragma vertex MyShadowVertexProgram
            #pragma fragment MyShadowFragmentProgram
            #pragma multi_compile_vertex _ _CASTING_PUNCTUAL_LIGHT_SHADOW
            // この回では、Fade と Transparent の影も α を読みます。UV を渡す頂点の側でもキーワードを使います。
            #pragma shader_feature_local _ _RENDERING_CUTOUT _RENDERING_FADE _RENDERING_TRANSPARENT
            // オンならディザの半透明の影、オフなら切り抜きの影です（Fade と Transparent のときだけ見ます）。
            #pragma shader_feature_local_fragment _SEMITRANSPARENT_SHADOWS
            #pragma shader_feature_local_fragment _SMOOTHNESS_ALBEDO

            #include "MyShadows.hlsl"
            ENDHLSL
        }

        Pass
        {
            Name "DepthOnly"
            Tags { "LightMode" = "DepthOnly" }

            ZWrite On
            ColorMask R
            Cull Back

            HLSLPROGRAM
            #pragma vertex MyDepthOnlyVertexProgram
            #pragma fragment MyDepthOnlyFragmentProgram
            #pragma shader_feature_local _RENDERING_CUTOUT
            #pragma shader_feature_local_fragment _SMOOTHNESS_ALBEDO

            #include "MyDepthOnly.hlsl"
            ENDHLSL
        }
    }

    CustomEditor "CSharpLearn.Rendering.SemitransparentShadows.Editor.MyLightingShaderGUI"
}
