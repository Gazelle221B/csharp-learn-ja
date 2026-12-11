// Adapted from Jasper Flick, Catlike Coding Advanced Rendering 1 (Flat and Wireframe Shading). Code license: MIT-0.
// geometry のプログラムで三角形ごとの平らな法線と重心座標を作り、ワイヤーフレームの線を重ねるシェーダーです。
// 色を描く2つのパス（Forward と G バッファ）にだけ geometry を付けます。geometry は頂点の位置を変えないので、
// 影と深さのパスは、ふつうの頂点のプログラムのままで同じ形になります。
Shader "Custom/AdvancedRendering/01 Flat Wireframe"
{
    Properties
    {
        _Tint ("Tint", Color) = (1, 1, 1, 1)
        _MainTex ("Albedo", 2D) = "white" {}
        [NoScaleOffset] _NormalMap ("Normals", 2D) = "bump" {}
        _BumpScale ("Bump Scale", Float) = 1
        [Gamma] _Metallic ("Metallic", Range(0, 1)) = 0
        _Smoothness ("Smoothness", Range(0, 1)) = 0.3
        // 線の色・なめらかさ・太さです（原文と同じ名前と範囲）。太さとなめらかさは、画面の画素いくつ分かです。
        _WireframeColor ("Wireframe Color", Color) = (0, 0, 0, 1)
        _WireframeSmoothing ("Wireframe Smoothing", Range(0, 10)) = 1
        _WireframeThickness ("Wireframe Thickness", Range(0, 10)) = 1
    }

    SubShader
    {
        Tags { "RenderPipeline" = "UniversalPipeline" "RenderType" = "Opaque" "Queue" = "Geometry" "UniversalMaterialType" = "Lit" }

        Pass
        {
            Name "UniversalForward"
            Tags { "LightMode" = "UniversalForward" }

            HLSLPROGRAM
            // geometry のプログラムを使います。対応しない環境（Metal など）では、このサブシェーダーは使われず、
            // 下の FallBack（ddx・ddy の平らな陰影）に替わります。#pragma target 4.0 と書いても同じ意味です。
            #pragma require geometry
            #pragma vertex MyVertexProgram
            #pragma geometry MyGeometryProgram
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

            #include "MyFlatWireframe.hlsl"
            ENDHLSL
        }

        Pass
        {
            Name "GBuffer"
            Tags { "LightMode" = "UniversalGBuffer" }

            HLSLPROGRAM
            #pragma target 4.5
            #pragma require geometry
            #pragma exclude_renderers gles3 glcore
            #pragma vertex MyVertexProgram
            #pragma geometry MyGeometryProgram
            #pragma fragment MyGBufferFragmentProgram
            #pragma multi_compile _ _MAIN_LIGHT_SHADOWS _MAIN_LIGHT_SHADOWS_CASCADE
            #pragma multi_compile_fragment _ _SHADOWS_SOFT _SHADOWS_SOFT_LOW _SHADOWS_SOFT_MEDIUM _SHADOWS_SOFT_HIGH
            #pragma multi_compile_fragment _ _REFLECTION_PROBE_BLENDING
            #pragma multi_compile_fragment _ _REFLECTION_PROBE_BOX_PROJECTION
            #pragma multi_compile_fragment _ _REFLECTION_PROBE_ATLAS
            #pragma multi_compile _ _CLUSTER_LIGHT_LOOP
            #pragma multi_compile_fragment _ _GBUFFER_NORMALS_OCT
            #pragma multi_compile_fragment _ _RENDER_PASS_ENABLED

            #include "MyFlatWireframe.hlsl"
            #include_with_pragmas "Packages/com.unity.render-pipelines.universal/ShaderLibrary/GBufferOutputFormat.hlsl"
            ENDHLSL
        }

        Pass
        {
            Name "ShadowCaster"
            Tags { "LightMode" = "ShadowCaster" }

            ZWrite On
            ZTest LEqual
            ColorMask 0

            HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex MyShadowVertexProgram
            #pragma fragment MyShadowFragmentProgram
            #pragma multi_compile_vertex _ _CASTING_PUNCTUAL_LIGHT_SHADOW
            #include "MyShadows.hlsl"
            ENDHLSL
        }

        Pass
        {
            Name "DepthOnly"
            Tags { "LightMode" = "DepthOnly" }

            ZWrite On
            ColorMask R

            HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex MyDepthVertexProgram
            #pragma fragment MyDepthOnlyFragmentProgram
            #include "MyShadows.hlsl"
            ENDHLSL
        }

        Pass
        {
            Name "DepthNormals"
            Tags { "LightMode" = "DepthNormals" }

            ZWrite On

            HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex MyDepthVertexProgram
            #pragma fragment MyDepthNormalsFragmentProgram
            #pragma multi_compile_fragment _ _GBUFFER_NORMALS_OCT
            // 色のパスは三角形の法線を使うので、法線の画像にも平らな法線（ddx・ddy）を書きます。
            #define _FLAT_SHADING
            #include "MyShadows.hlsl"
            ENDHLSL
        }
    }

    FallBack "Custom/AdvancedRendering/01 Flat Shading"
}
