// Adapted from Jasper Flick, Catlike Coding Rendering 7. Code license: MIT-0.
Shader "Custom/Rendering/07 Shadows"
{
    Properties
    {
        _Tint ("Tint", Color) = (1, 1, 1, 1)
        _MainTex ("Albedo", 2D) = "white" {}
        [NoScaleOffset] _NormalMap ("Normals", 2D) = "bump" {}
        _BumpScale ("Bump Scale", Float) = 1
        [Gamma] _Metallic ("Metallic", Range(0, 1)) = 0
        _Smoothness ("Smoothness", Range(0, 1)) = 0.35
        // オンにすると、この物は影を受けません（影を落とすかどうかは Renderer の Cast Shadows で決めます）。
        [Toggle(_RECEIVE_SHADOWS_OFF)] _ReceiveShadowsOff ("Receive Shadows Off", Float) = 0
        // URP は影の画像を描くとき、すべての物に固定のずれ（傾き 2.5、深さ 1）を足します。
        // ここへ −2.5 と −1 を入れると、そのずれを打ち消して、バイアスのない姿を確かめられます。
        _CasterOffsetFactor ("Caster Offset Factor", Range(-2.5, 0)) = 0
        _CasterOffsetUnits ("Caster Offset Units", Range(-1, 0)) = 0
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
            // 影を受ける側のキーワードです。URP が、影の設定とライトの数に合わせて有効にします。
            // _MAIN_LIGHT_SHADOWS_SCREEN（画面の影）は Renderer Feature が要るので用意しません。
            #pragma multi_compile _ _MAIN_LIGHT_SHADOWS _MAIN_LIGHT_SHADOWS_CASCADE
            #pragma multi_compile _ _ADDITIONAL_LIGHTS
            #pragma multi_compile_fragment _ _ADDITIONAL_LIGHT_SHADOWS
            #pragma multi_compile_fragment _ _SHADOWS_SOFT _SHADOWS_SOFT_LOW _SHADOWS_SOFT_MEDIUM _SHADOWS_SOFT_HIGH
            #pragma multi_compile _ _CLUSTER_LIGHT_LOOP
            #pragma multi_compile_fragment _ _LIGHT_COOKIES
            // マテリアルのキーワードを実行中に切り替えても、必ず両方の形が用意されているように multi_compile にします。
            #pragma multi_compile_local _ _RECEIVE_SHADOWS_OFF

            // 従法線を画素ごとに計算します（第6回と同じ）。
            #define BINORMAL_PER_FRAGMENT

            #include "MyLighting.hlsl"
            ENDHLSL
        }

        Pass
        {
            Name "ShadowCaster"
            Tags { "LightMode" = "ShadowCaster" }

            // 深さだけを書きます。色は書きません。
            ZWrite On
            ZTest LEqual
            ColorMask 0
            Cull Back
            // URP が足す固定のずれに、さらにこの値を足します（ふだんは 0）。
            Offset [_CasterOffsetFactor], [_CasterOffsetUnits]

            HLSLPROGRAM
            #pragma vertex MyShadowVertexProgram
            #pragma fragment MyShadowFragmentProgram
            // 平行光の影を描くときは無効、点光源とスポットライトの影を描くときは URP が有効にします。
            #pragma multi_compile_vertex _ _CASTING_PUNCTUAL_LIGHT_SHADOW

            #include "MyShadows.hlsl"
            ENDHLSL
        }
    }
}
