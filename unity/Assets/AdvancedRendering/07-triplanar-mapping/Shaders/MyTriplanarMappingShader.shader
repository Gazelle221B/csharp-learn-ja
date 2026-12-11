// Adapted from Jasper Flick, Catlike Coding Advanced Rendering 7 (Triplanar Mapping). Code license: MIT-0.
// UV を使わずに、世界の位置から3つの向きに模様を映して混ぜるシェーダーです。
// 色・G バッファ・深さと法線のパスは同じ関数で面の性質を求めます。影と深さだけのパスは、位置だけを使います。
Shader "Custom/AdvancedRendering/07 Triplanar Mapping"
{
    Properties
    {
        // 世界の長さ 1 に、模様をいくつ並べるかです（原文と同じく、タイリングとずらす量の代わりに、この1つの値を使います）。
        _MapScale ("Map Scale", Float) = 1
        [NoScaleOffset] _MainTex ("Albedo", 2D) = "white" {}
        // R：金属らしさ、G：くぼみの暗さ、B：高さ、A：なめらかさ
        [NoScaleOffset] _MOHSMap ("MOHS", 2D) = "white" {}
        [NoScaleOffset] _NormalMap ("Normals", 2D) = "bump" {}
        // オンにすると、上を向いた面だけ、下の3枚の画像を使います。
        [Toggle(_SEPARATE_TOP_MAPS)] _SeparateTopMaps ("Separate Top Maps", Float) = 0
        [NoScaleOffset] _TopMainTex ("Top Albedo", 2D) = "white" {}
        [NoScaleOffset] _TopMOHSMap ("Top MOHS", 2D) = "white" {}
        [NoScaleOffset] _TopNormalMap ("Top Normals", 2D) = "bump" {}
        _BlendOffset ("Blend Offset", Range(0, 0.5)) = 0.25
        _BlendExponent ("Blend Exponent", Range(1, 8)) = 2
        _BlendHeightStrength ("Blend Height Strength", Range(0, 0.99)) = 0.5
        // 確かめるための表示です。Weights は3つの重みを赤・緑・青で、Albedo は光を当てない模様の色を見せます。
        [KeywordEnum(Off, Weights, Albedo)] _Debug ("Debug View", Float) = 0
    }

    SubShader
    {
        Tags { "RenderPipeline" = "UniversalPipeline" "RenderType" = "Opaque" "Queue" = "Geometry" "UniversalMaterialType" = "Lit" }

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
            #pragma multi_compile_fragment _ _REFLECTION_PROBE_BLENDING
            #pragma multi_compile_fragment _ _REFLECTION_PROBE_BOX_PROJECTION
            #pragma multi_compile_fragment _ _REFLECTION_PROBE_ATLAS
            #pragma multi_compile_fog
            #pragma shader_feature_local_fragment _SEPARATE_TOP_MAPS
            #pragma shader_feature_local_fragment _DEBUG_OFF _DEBUG_WEIGHTS _DEBUG_ALBEDO

            #include "MyTriplanarLighting.hlsl"
            ENDHLSL
        }

        Pass
        {
            Name "GBuffer"
            Tags { "LightMode" = "UniversalGBuffer" }

            HLSLPROGRAM
            #pragma target 4.5
            #pragma exclude_renderers gles3 glcore
            #pragma vertex MyVertexProgram
            #pragma fragment MyGBufferFragmentProgram
            #pragma multi_compile _ _MAIN_LIGHT_SHADOWS _MAIN_LIGHT_SHADOWS_CASCADE
            #pragma multi_compile_fragment _ _SHADOWS_SOFT _SHADOWS_SOFT_LOW _SHADOWS_SOFT_MEDIUM _SHADOWS_SOFT_HIGH
            #pragma multi_compile_fragment _ _REFLECTION_PROBE_BLENDING
            #pragma multi_compile_fragment _ _REFLECTION_PROBE_BOX_PROJECTION
            #pragma multi_compile_fragment _ _REFLECTION_PROBE_ATLAS
            #pragma multi_compile _ _CLUSTER_LIGHT_LOOP
            #pragma multi_compile_fragment _ _GBUFFER_NORMALS_OCT
            #pragma multi_compile_fragment _ _RENDER_PASS_ENABLED
            #pragma shader_feature_local_fragment _SEPARATE_TOP_MAPS

            #include "MyTriplanarLighting.hlsl"
            #include_with_pragmas "Packages/com.unity.render-pipelines.universal/ShaderLibrary/GBufferOutputFormat.hlsl"
            ENDHLSL
        }

        // 影を落とすパスです。上の面の画像を使うかどうかは影に関係しないので、_SEPARATE_TOP_MAPS を宣言しません（原文と同じ）。
        Pass
        {
            Name "ShadowCaster"
            Tags { "LightMode" = "ShadowCaster" }

            ZWrite On
            ZTest LEqual
            ColorMask 0

            HLSLPROGRAM
            #pragma vertex MyShadowVertexProgram
            #pragma fragment MyShadowFragmentProgram
            #pragma multi_compile_vertex _ _CASTING_PUNCTUAL_LIGHT_SHADOW

            #include "MyTriplanarShadows.hlsl"
            ENDHLSL
        }

        Pass
        {
            Name "DepthOnly"
            Tags { "LightMode" = "DepthOnly" }

            ZWrite On
            ColorMask R

            HLSLPROGRAM
            #pragma vertex MyDepthVertexProgram
            #pragma fragment MyDepthOnlyFragmentProgram

            #include "MyTriplanarShadows.hlsl"
            ENDHLSL
        }

        Pass
        {
            Name "DepthNormals"
            Tags { "LightMode" = "DepthNormals" }

            ZWrite On

            HLSLPROGRAM
            #pragma vertex MyDepthNormalsVertexProgram
            #pragma fragment MyDepthNormalsFragmentProgram
            #pragma multi_compile_fragment _ _GBUFFER_NORMALS_OCT
            #pragma shader_feature_local_fragment _SEPARATE_TOP_MAPS

            #include "MyTriplanarShadows.hlsl"
            ENDHLSL
        }
    }

    FallBack "Hidden/Universal Render Pipeline/FallbackError"
}
