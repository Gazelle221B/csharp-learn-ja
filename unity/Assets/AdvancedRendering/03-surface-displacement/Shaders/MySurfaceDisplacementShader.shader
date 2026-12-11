// Adapted from Jasper Flick, Catlike Coding Advanced Rendering 3 (Surface Displacement). Code license: MIT-0.
// 第2回のテッセレーションで細かく分けた頂点を、高さの画像の分だけ法線の向きに動かすシェーダーです。
// 変位は面の形を変えるので、すべてのパス（色・G バッファ・影・深さ・深さと法線）が同じテッセレーションと変位を通します。
// 視界の外の三角形を捨てる（_TESSELLATION_CULLING）のは、カメラから見るパスだけです。影のパスでは、
// カメラの視界の外にある物も影を落とすので捨てません。
Shader "Custom/AdvancedRendering/03 Surface Displacement"
{
    Properties
    {
        _Tint ("Tint", Color) = (1, 1, 1, 1)
        _MainTex ("Albedo", 2D) = "white" {}
        [NoScaleOffset] _NormalMap ("Normals", 2D) = "bump" {}
        _BumpScale ("Bump Scale", Float) = 1
        [Gamma] _Metallic ("Metallic", Range(0, 1)) = 0
        _Smoothness ("Smoothness", Range(0, 1)) = 0.3
        // 高さの画像です。何も入れないと灰色（0.5）なので、頂点は動きません。
        [NoScaleOffset] _ParallaxMap ("Displacement", 2D) = "gray" {}
        // 変位の強さです（原文と同じく、Rendering 第20回の視差の強さの欄を使います）。
        _ParallaxStrength ("Displacement Strength", Range(0, 1)) = 0
        [KeywordEnum(Uniform, Edge)] _Tessellation ("Tessellation Mode", Float) = 0
        _TessellationUniform ("Tessellation Uniform", Range(1, 64)) = 1
        _TessellationEdgeLength ("Tessellation Edge Length", Range(5, 100)) = 50
        // 視界の外の三角形を捨てるかどうかと、捨てるときに残す余白（強さに掛ける割合。原文は 0.5）です。
        [Toggle(_TESSELLATION_CULLING)] _TessellationCulling ("Tessellation Culling", Float) = 1
        _TessellationCullingBias ("Tessellation Culling Bias", Range(0, 1)) = 0.5
    }

    SubShader
    {
        Tags { "RenderPipeline" = "UniversalPipeline" "RenderType" = "Opaque" "Queue" = "Geometry" "UniversalMaterialType" = "Lit" }

        Pass
        {
            Name "UniversalForward"
            Tags { "LightMode" = "UniversalForward" }

            HLSLPROGRAM
            #pragma require tessellation
            #pragma vertex MyTessellationVertexProgram
            #pragma hull MyHullProgram
            #pragma domain MyDomainProgram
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
            #pragma shader_feature_local _TESSELLATION_CULLING

            #include "MyLighting.hlsl"
            #include "MyTessellation.hlsl"
            ENDHLSL
        }

        Pass
        {
            Name "GBuffer"
            Tags { "LightMode" = "UniversalGBuffer" }

            HLSLPROGRAM
            #pragma target 4.5
            #pragma require tessellation
            #pragma exclude_renderers gles3 glcore
            #pragma vertex MyTessellationVertexProgram
            #pragma hull MyHullProgram
            #pragma domain MyDomainProgram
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
            #pragma shader_feature_local _TESSELLATION_CULLING

            #include "MyLighting.hlsl"
            #include "MyTessellation.hlsl"
            #include_with_pragmas "Packages/com.unity.render-pipelines.universal/ShaderLibrary/GBufferOutputFormat.hlsl"
            ENDHLSL
        }

        // 影を落とすパスも、分けて動かした形で影を落とします（原文と同じ）。
        // 影の地図はライトから見た絵なので、カメラの視界で三角形を捨てることはしません（_TESSELLATION_CULLING を宣言しません）。
        Pass
        {
            Name "ShadowCaster"
            Tags { "LightMode" = "ShadowCaster" }

            ZWrite On
            ZTest LEqual
            ColorMask 0

            HLSLPROGRAM
            #pragma require tessellation
            #pragma vertex MyTessellationVertexProgram
            #pragma hull MyHullProgram
            #pragma domain MyDomainProgram
            #pragma fragment MyShadowFragmentProgram
            #pragma multi_compile_vertex _ _CASTING_PUNCTUAL_LIGHT_SHADOW
            #pragma shader_feature_local _TESSELLATION_UNIFORM _TESSELLATION_EDGE

            #define TESSELLATION_VERTEX_PROGRAM MyShadowVertexProgram
            #define TESSELLATION_VERTEX_OUTPUT ShadowInterpolators
            #include "MyShadows.hlsl"
            #include "MyTessellation.hlsl"
            ENDHLSL
        }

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
            #pragma shader_feature_local _TESSELLATION_CULLING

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
            #pragma shader_feature_local _TESSELLATION_CULLING

            // このパスは法線マップを使うので、接線も運びます。
            #define TESSELLATION_TANGENT 1
            #define TESSELLATION_VERTEX_PROGRAM MyDepthNormalsVertexProgram
            #define TESSELLATION_VERTEX_OUTPUT DepthNormalsInterpolators
            #include "MyShadows.hlsl"
            #include "MyTessellation.hlsl"
            ENDHLSL
        }
    }

    FallBack "Hidden/Universal Render Pipeline/FallbackError"
}
