// Adapted from Jasper Flick, Catlike Coding Advanced Rendering 2 (Tessellation). Code license: MIT-0.
// 第1回のワイヤーフレームに、テッセレーション（三角形を GPU の上で細かく分ける段）を足したシェーダーです。
// パスごとに、どの段を通すかを決めています。
//   Forward・G バッファ：頂点 → hull → テッセレーター → domain → geometry（線）→ 画素
//   DepthOnly・DepthNormals：頂点 → hull → テッセレーター → domain → 画素（色のパスと同じ分け方で、同じ深さにします）
//   ShadowCaster：分けません。分けた点は元の三角形の面の上にあるので、形は変わらないからです（原文と同じ）。
Shader "Custom/AdvancedRendering/02 Tessellation"
{
    Properties
    {
        _Tint ("Tint", Color) = (1, 1, 1, 1)
        _MainTex ("Albedo", 2D) = "white" {}
        [NoScaleOffset] _NormalMap ("Normals", 2D) = "bump" {}
        _BumpScale ("Bump Scale", Float) = 1
        [Gamma] _Metallic ("Metallic", Range(0, 1)) = 0
        _Smoothness ("Smoothness", Range(0, 1)) = 0.3
        _WireframeColor ("Wireframe Color", Color) = (0, 0, 0, 1)
        _WireframeSmoothing ("Wireframe Smoothing", Range(0, 10)) = 1
        _WireframeThickness ("Wireframe Thickness", Range(0, 10)) = 1
        // 分け方の決め方です。Uniform はどの辺も同じ係数、Edge は画面の上での辺の長さから係数を決めます。
        [KeywordEnum(Uniform, Edge)] _Tessellation ("Tessellation Mode", Float) = 0
        // Uniform のときの係数です。GPU が受け付ける係数は 64 までです。
        _TessellationUniform ("Tessellation Uniform", Range(1, 64)) = 1
        // Edge のときの、1本の辺を画面の何画素にしたいかです（原文と同じ 5〜100）。
        _TessellationEdgeLength ("Tessellation Edge Length", Range(5, 100)) = 50
        // 係数の数え方です（原文は fractional_odd だけを使います）。
        [KeywordEnum(Integer, FractionalOdd, FractionalEven)] _Partitioning ("Partitioning", Float) = 1
    }

    SubShader
    {
        Tags { "RenderPipeline" = "UniversalPipeline" "RenderType" = "Opaque" "Queue" = "Geometry" "UniversalMaterialType" = "Lit" }

        Pass
        {
            Name "UniversalForward"
            Tags { "LightMode" = "UniversalForward" }

            HLSLPROGRAM
            // テッセレーション（hull と domain の段）と geometry の段を使います。#pragma target 4.6 と書いても同じです。
            // どちらかに対応しない環境（Metal は両方とも使えません）では、このサブシェーダーは使われません。
            #pragma require tessellation geometry
            #pragma vertex MyTessellationVertexProgram
            #pragma hull MyHullProgram
            #pragma domain MyDomainProgram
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
            #pragma shader_feature_local _TESSELLATION_UNIFORM _TESSELLATION_EDGE
            #pragma shader_feature_local _PARTITIONING_INTEGER _PARTITIONING_FRACTIONALODD _PARTITIONING_FRACTIONALEVEN

            #include "MyFlatWireframe.hlsl"
            #include "MyTessellation.hlsl"
            ENDHLSL
        }

        Pass
        {
            Name "GBuffer"
            Tags { "LightMode" = "UniversalGBuffer" }

            HLSLPROGRAM
            #pragma target 4.5
            #pragma require tessellation geometry
            #pragma exclude_renderers gles3 glcore
            #pragma vertex MyTessellationVertexProgram
            #pragma hull MyHullProgram
            #pragma domain MyDomainProgram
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
            #pragma shader_feature_local _TESSELLATION_UNIFORM _TESSELLATION_EDGE
            #pragma shader_feature_local _PARTITIONING_INTEGER _PARTITIONING_FRACTIONALODD _PARTITIONING_FRACTIONALEVEN

            #include "MyFlatWireframe.hlsl"
            #include "MyTessellation.hlsl"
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

        // URP は、深さを先に書いたとき、色のパスを「深さがちょうど同じ所だけ描く」（ZTest Equal）にすることがあります
        // （Depth Priming）。分け方が違うと深さがわずかにずれるので、深さのパスも同じテッセレーションを通します。
        Pass
        {
            Name "DepthOnly"
            Tags { "LightMode" = "DepthOnly" }

            ZWrite On
            ColorMask R

            HLSLPROGRAM
            #pragma require tessellation
            #pragma vertex MyTessellationVertexProgram
            #pragma hull MyHullProgram
            #pragma domain MyDomainProgram
            #pragma fragment MyDepthOnlyFragmentProgram
            #pragma shader_feature_local _TESSELLATION_UNIFORM _TESSELLATION_EDGE
            #pragma shader_feature_local _PARTITIONING_INTEGER _PARTITIONING_FRACTIONALODD _PARTITIONING_FRACTIONALEVEN

            #define TESSELLATION_VERTEX_PROGRAM MyDepthVertexProgram
            #define TESSELLATION_VERTEX_OUTPUT ShadowInterpolators
            #include "MyShadows.hlsl"
            #include "MyTessellation.hlsl"
            ENDHLSL
        }

        Pass
        {
            Name "DepthNormals"
            Tags { "LightMode" = "DepthNormals" }

            ZWrite On

            HLSLPROGRAM
            #pragma require tessellation
            #pragma vertex MyTessellationVertexProgram
            #pragma hull MyHullProgram
            #pragma domain MyDomainProgram
            #pragma fragment MyDepthNormalsFragmentProgram
            #pragma multi_compile_fragment _ _GBUFFER_NORMALS_OCT
            #pragma shader_feature_local _TESSELLATION_UNIFORM _TESSELLATION_EDGE
            #pragma shader_feature_local _PARTITIONING_INTEGER _PARTITIONING_FRACTIONALODD _PARTITIONING_FRACTIONALEVEN

            #define _FLAT_SHADING
            #define TESSELLATION_VERTEX_PROGRAM MyDepthVertexProgram
            #define TESSELLATION_VERTEX_OUTPUT ShadowInterpolators
            #include "MyShadows.hlsl"
            #include "MyTessellation.hlsl"
            ENDHLSL
        }
    }

    FallBack "Hidden/Universal Render Pipeline/FallbackError"
}
