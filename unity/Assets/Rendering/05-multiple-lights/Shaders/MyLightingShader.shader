// Adapted from Jasper Flick, Catlike Coding Rendering 5. Code license: MIT-0.
Shader "Custom/Rendering/05 Multiple Lights"
{
    Properties
    {
        _Tint ("Tint", Color) = (1, 1, 1, 1)
        _MainTex ("Albedo", 2D) = "white" {}
        [Gamma] _Metallic ("Metallic", Range(0, 1)) = 0
        _Smoothness ("Smoothness", Range(0, 1)) = 0.5
        // 光の種類ごとに切り出して確かめるための切り替えです。Full がふだんの表示です。
        [KeywordEnum(Full, MainOnly, AdditionalOnly, VertexOnly, IndirectSH)] _LightDebug ("Light Debug", Float) = 0
    }

    SubShader
    {
        Tags { "RenderPipeline" = "UniversalPipeline" "RenderType" = "Opaque" "Queue" = "Geometry" }

        // Built-in RP の ForwardBase + ForwardAdd の2つのパスの代わりに、URP では1つのパスで全部の光を足します。
        Pass
        {
            Name "UniversalForward"
            Tags { "LightMode" = "UniversalForward" }

            HLSLPROGRAM
            #pragma vertex MyVertexProgram
            #pragma fragment MyFragmentProgram
            // 追加の光：なし／頂点ごと／ピクセルごと。どれになるかは URP アセットの設定で決まります。
            #pragma multi_compile _ _ADDITIONAL_LIGHTS_VERTEX _ADDITIONAL_LIGHTS
            // Forward+（画面を区画に分けて光を探す方式）用です。
            #pragma multi_compile _ _CLUSTER_LIGHT_LOOP
            // ライトクッキー（光に模様を付ける画像）を使う光があるときに有効になります。
            #pragma multi_compile_fragment _ _LIGHT_COOKIES
            #pragma multi_compile_local _LIGHTDEBUG_FULL _LIGHTDEBUG_MAINONLY _LIGHTDEBUG_ADDITIONALONLY _LIGHTDEBUG_VERTEXONLY _LIGHTDEBUG_INDIRECTSH

            #include "MyLighting.hlsl"
            // 2回目の #include は、インクルードガードのおかげで何も起きません。
            #include "MyLighting.hlsl"
            ENDHLSL
        }
    }
}
