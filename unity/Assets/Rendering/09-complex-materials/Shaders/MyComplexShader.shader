// Adapted from Jasper Flick, Catlike Coding Rendering 9. Code license: MIT-0.
Shader "Custom/Rendering/09 Complex Materials"
{
    Properties
    {
        _Tint ("Tint", Color) = (1, 1, 1, 1)
        _MainTex ("Albedo", 2D) = "white" {}
        [NoScaleOffset] _NormalMap ("Normals", 2D) = "bump" {}
        _BumpScale ("Bump Scale", Float) = 1
        // 金属度の画像（R）となめらかさ（A）。画像があるときは、R をそのまま金属度にします。
        [NoScaleOffset] _MetallicMap ("Metallic", 2D) = "white" {}
        [Gamma] _Metallic ("Metallic", Range(0, 1)) = 0
        _Smoothness ("Smoothness", Range(0, 1)) = 0.5
        // 発光。[HDR] を付けると、色を選ぶ窓で 1 より明るい色を選べます。
        [NoScaleOffset] _EmissionMap ("Emission", 2D) = "black" {}
        [HDR] _EmissionColor ("Emission", Color) = (0, 0, 0, 1)
        _DetailTex ("Detail Albedo", 2D) = "gray" {}
        [NoScaleOffset] _DetailNormalMap ("Detail Normals", 2D) = "bump" {}
        _DetailBumpScale ("Detail Bump Scale", Float) = 1
        [Toggle(_RECEIVE_SHADOWS_OFF)] _ReceiveShadowsOff ("Receive Shadows Off", Float) = 0
        [KeywordEnum(URP, Manual, Off)] _Reflections ("Reflections", Float) = 0
    }

    SubShader
    {
        Tags { "RenderPipeline" = "UniversalPipeline" "RenderType" = "Opaque" "Queue" = "Geometry" }

        Pass
        {
            Name "UniversalForward"
            Tags { "LightMode" = "UniversalForward" }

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
            // 実行中にスクリプトやテストで切り替える、確かめるためのスイッチは multi_compile のままです。
            #pragma multi_compile_local _ _RECEIVE_SHADOWS_OFF
            #pragma multi_compile_local_fragment _REFLECTIONS_URP _REFLECTIONS_MANUAL _REFLECTIONS_OFF
            // マテリアルを作るときに決める「画像があるか」「どこから読むか」は shader_feature にします。
            // ビルドには、使われているマテリアルの組み合わせだけが入ります。
            #pragma shader_feature_local_fragment _METALLIC_MAP
            #pragma shader_feature_local_fragment _ _SMOOTHNESS_ALBEDO _SMOOTHNESS_METALLIC
            #pragma shader_feature_local_fragment _EMISSION_MAP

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

            #include "MyShadows.hlsl"
            ENDHLSL
        }
    }

    // インスペクターの表示を、自分で書いた ShaderGUI に任せます。名前空間を含めた名前で書きます。
    CustomEditor "CSharpLearn.Rendering.ComplexMaterials.Editor.MyLightingShaderGUI"
}
