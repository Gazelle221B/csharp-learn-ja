// Adapted from Jasper Flick, Catlike Coding Rendering 6. Code license: MIT-0.
Shader "Custom/Rendering/06 Bumpiness"
{
    Properties
    {
        _Tint ("Tint", Color) = (1, 1, 1, 1)
        _MainTex ("Albedo", 2D) = "white" {}
        [NoScaleOffset] _NormalMap ("Normals", 2D) = "bump" {}
        _BumpScale ("Bump Scale", Float) = 1
        _DetailTex ("Detail Albedo", 2D) = "gray" {}
        [NoScaleOffset] _DetailNormalMap ("Detail Normals", 2D) = "bump" {}
        _DetailBumpScale ("Detail Bump Scale", Float) = 1
        [NoScaleOffset] _HeightMap ("Heights", 2D) = "gray" {}
        [Gamma] _Metallic ("Metallic", Range(0, 1)) = 0
        _Smoothness ("Smoothness", Range(0, 1)) = 0.35
        [KeywordEnum(NormalMap, HeightMap, DetailNormal, Flat)] _BumpMode ("Bump Mode", Float) = 0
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
            #pragma multi_compile _ _ADDITIONAL_LIGHTS
            #pragma multi_compile _ _CLUSTER_LIGHT_LOOP
            #pragma multi_compile_fragment _ _LIGHT_COOKIES
            // マテリアルのキーワードを実行中に切り替えても、必ず全部の形が用意されているように multi_compile にします。
            #pragma multi_compile_local _BUMPMODE_NORMALMAP _BUMPMODE_HEIGHTMAP _BUMPMODE_DETAILNORMAL _BUMPMODE_FLAT

            // 従法線を画素ごとに計算します（消すと頂点で計算して補間します）。
            #define BINORMAL_PER_FRAGMENT

            #include "MyLighting.hlsl"
            ENDHLSL
        }
    }
}
