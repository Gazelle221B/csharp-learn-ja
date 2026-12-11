// Adapted from Jasper Flick, Catlike Coding Rendering 20. Code license: MIT-0.
Shader "Custom/Rendering/20 Parallax"
{
    Properties
    {
        _Tint ("Tint", Color) = (1, 1, 1, 1)
        _MainTex ("Albedo", 2D) = "white" {}
        // α がこれより小さい所を切り抜きます（Cutout と、Fade・Transparent の切り抜きの影で使います）。
        _Cutoff ("Alpha Cutoff", Range(0, 1)) = 0.5
        [NoScaleOffset] _NormalMap ("Normals", 2D) = "bump" {}
        _BumpScale ("Bump Scale", Float) = 1
        // 高さの画像（G を読みます）。何も入れないときは黒、つまり全部が一番低い所です（原文と同じ）。
        [NoScaleOffset] _ParallaxMap ("Parallax", 2D) = "black" {}
        // UV をずらす量の大きさです。0 ならずらしません。
        _ParallaxStrength ("Parallax Strength", Range(0, 0.1)) = 0
        // ずらし方です。Offset は1回だけ読む、Limited はその割り算なし、Raymarch は光線を少しずつ進める、
        // Interpolate はその最後を直線でつなぐ、Search は最後を半分ずつ探す方法です。
        [KeywordEnum(Offset, Limited, Raymarch, Interpolate, Search)] _ParallaxMethod ("Parallax Method", Float) = 0
        // 見る向きの z に足してから割る数です（原文の PARALLAX_BIAS。URP の Lit は 0.42 に決めてあります）。
        _ParallaxBias ("Parallax Bias", Range(0, 1)) = 0.42
        // 光線を進める回数です（Raymarch・Interpolate・Search で使います）。
        [IntRange] _ParallaxSteps ("Parallax Steps", Range(1, 64)) = 10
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
        // オンなら、霧の濃さをカメラからの距離で決めます。オフなら深度（カメラの向きに沿った奥行き）です。
        [Toggle(_FOG_DISTANCE)] _FogDistance ("Fog By Distance", Float) = 0
        // 色の混ぜ方と深さの書き込みです。描画モードに合わせてインスペクターが書き換えるので、欄は隠します。
        // 既定は不透明（One Zero：自分の色だけ、深さを書く）です。
        [HideInInspector] _SrcBlend ("_SrcBlend", Float) = 1
        [HideInInspector] _DstBlend ("_DstBlend", Float) = 0
        [HideInInspector] _ZWrite ("_ZWrite", Float) = 1
    }

    SubShader
    {
        // Queue と RenderType は不透明のときの値です。ほかの描画モードでは、マテリアルの側で上書きします。
        // UniversalMaterialType は、Deferred の光のパスに「URP の Lit と同じ計算で光を当ててよい」と知らせる札です。
        Tags { "RenderPipeline" = "UniversalPipeline" "RenderType" = "Opaque" "Queue" = "Geometry" "UniversalMaterialType" = "Lit" }

        Pass
        {
            Name "UniversalForward"
            Tags { "LightMode" = "UniversalForward" }

            // 画面の色 = 自分の色 × _SrcBlend ＋ 後ろの色 × _DstBlend です。
            Blend [_SrcBlend] [_DstBlend]
            ZWrite [_ZWrite]

            HLSLPROGRAM
            // インスタンシングは Shader Model 3.5 以上の機能です（UnityInstancing.hlsl がそれより低いと使いません）。
            #pragma target 3.5
            #pragma vertex MyVertexProgram
            #pragma fragment MyFragmentProgram
            // インスタンシングで描く版（INSTANCING_ON）も作ります。マテリアルの Enable GPU Instancing をオンにすると、Unity がこの版を使います。
            #pragma multi_compile_instancing
            // LOD を切り替えている割合（unity_LODFade）も、物ごとの表から読みます。原文の Unity 2017 では instancing_options lodfade が
            // 要りましたが、Unity 6 ではこれが既定です（やめるときに nolodfade を書きます）。
            #pragma multi_compile _ _MAIN_LIGHT_SHADOWS _MAIN_LIGHT_SHADOWS_CASCADE
            #pragma multi_compile _ _ADDITIONAL_LIGHTS
            #pragma multi_compile_fragment _ _ADDITIONAL_LIGHT_SHADOWS
            #pragma multi_compile_fragment _ _SHADOWS_SOFT _SHADOWS_SOFT_LOW _SHADOWS_SOFT_MEDIUM _SHADOWS_SOFT_HIGH
            #pragma multi_compile _ _CLUSTER_LIGHT_LOOP
            // ライトマップを持つ物（LIGHTMAP_ON）か、方向つきのライトマップ（DIRLIGHTMAP_COMBINED）かを、Unity が物ごとに選びます。
            #pragma multi_compile _ LIGHTMAP_ON
            #pragma multi_compile _ DIRLIGHTMAP_COMBINED
            // 焼いた影と実行中の影の混ぜ方です。Unity が、ライトと Lighting の設定（Mixed Lighting）から選びます。
            // Subtractive と Shadowmask では LIGHTMAP_SHADOW_MIXING、Shadowmask と Distance Shadowmask では SHADOWS_SHADOWMASK が付きます。
            #pragma multi_compile _ LIGHTMAP_SHADOW_MIXING
            #pragma multi_compile _ SHADOWS_SHADOWMASK
            // リアルタイム GI のライトマップを持つ物です（Lighting の Realtime Global Illumination で計算した物）。
            #pragma multi_compile _ DYNAMICLIGHTMAP_ON
            // LOD Group が2つの LOD を混ぜている間だけ、Unity がこのキーワードを付けます。
            #pragma multi_compile _ LOD_FADE_CROSSFADE
            #pragma multi_compile_fragment _ _LIGHT_COOKIES
            #pragma multi_compile_fragment _ _REFLECTION_PROBE_BLENDING
            #pragma multi_compile_fragment _ _REFLECTION_PROBE_BOX_PROJECTION
            #pragma multi_compile_fragment _ _REFLECTION_PROBE_ATLAS
            #pragma multi_compile_fragment _ REFLECTION_PROBE_ROTATION
            #pragma multi_compile_local _ _RECEIVE_SHADOWS_OFF
            #pragma multi_compile_local_fragment _REFLECTIONS_URP _REFLECTIONS_MANUAL _REFLECTIONS_OFF
            // 霧のキーワード（なし・FOG_LINEAR・FOG_EXP・FOG_EXP2）を、Lighting ウィンドウの設定に合わせて Unity が選びます。
            #pragma multi_compile_fog
            #pragma shader_feature_local_fragment _FOG_DISTANCE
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
            // 視差のキーワードです。高さの画像があるときだけ _PARALLAX_MAP をオンにします（頂点でも見る向きを作るので、両方のプログラムで使います）。
            #pragma shader_feature_local _PARALLAX_MAP
            #pragma shader_feature_local_fragment _PARALLAXMETHOD_OFFSET _PARALLAXMETHOD_LIMITED _PARALLAXMETHOD_RAYMARCH _PARALLAXMETHOD_INTERPOLATE _PARALLAXMETHOD_SEARCH

            #define BINORMAL_PER_FRAGMENT

            #include "MyLighting.hlsl"
            ENDHLSL
        }

        // Deferred のときだけ使うパスです。光は計算せず、面の情報を G バッファ（何枚かの画面）に書きます。
        // 不透明な物（RenderQueue 2500 以下）だけが、このパスで描かれます。
        Pass
        {
            Name "GBuffer"
            Tags { "LightMode" = "UniversalGBuffer" }

            ZWrite [_ZWrite]
            ZTest LEqual

            HLSLPROGRAM
            // G バッファは同時に何枚もの画面へ書くので、Shader Model 4.5 以上が要ります。OpenGL 系では Deferred を使えません。
            #pragma target 4.5
            #pragma exclude_renderers gles3 glcore
            #pragma vertex MyVertexProgram
            #pragma fragment MyGBufferFragmentProgram
            // インスタンシングで描く版（INSTANCING_ON）も作ります。マテリアルの Enable GPU Instancing をオンにすると、Unity がこの版を使います。
            #pragma multi_compile_instancing
            // LOD を切り替えている割合（unity_LODFade）も、物ごとの表から読みます。原文の Unity 2017 では instancing_options lodfade が
            // 要りましたが、Unity 6 ではこれが既定です（やめるときに nolodfade を書きます）。
            // Subtractive の引き算は、主光源の実行中の影を読むので、G バッファのパスでも影のキーワードを持ちます。
            #pragma multi_compile _ _MAIN_LIGHT_SHADOWS _MAIN_LIGHT_SHADOWS_CASCADE
            #pragma multi_compile_fragment _ _SHADOWS_SOFT _SHADOWS_SOFT_LOW _SHADOWS_SOFT_MEDIUM _SHADOWS_SOFT_HIGH
            // 映り込みは G バッファを書くときに計算するので、反射プローブのキーワードは Forward と同じものを持ちます。
            #pragma multi_compile_fragment _ _REFLECTION_PROBE_BLENDING
            #pragma multi_compile_fragment _ _REFLECTION_PROBE_BOX_PROJECTION
            #pragma multi_compile_fragment _ _REFLECTION_PROBE_ATLAS
            #pragma multi_compile_fragment _ REFLECTION_PROBE_ROTATION
            #pragma multi_compile _ _CLUSTER_LIGHT_LOOP
            // ライトマップを持つ物（LIGHTMAP_ON）か、方向つきのライトマップ（DIRLIGHTMAP_COMBINED）かを、Unity が物ごとに選びます。
            #pragma multi_compile _ LIGHTMAP_ON
            #pragma multi_compile _ DIRLIGHTMAP_COMBINED
            // 焼いた影と実行中の影の混ぜ方です。Unity が、ライトと Lighting の設定（Mixed Lighting）から選びます。
            // Subtractive と Shadowmask では LIGHTMAP_SHADOW_MIXING、Shadowmask と Distance Shadowmask では SHADOWS_SHADOWMASK が付きます。
            #pragma multi_compile _ LIGHTMAP_SHADOW_MIXING
            #pragma multi_compile _ SHADOWS_SHADOWMASK
            // リアルタイム GI のライトマップを持つ物です（Lighting の Realtime Global Illumination で計算した物）。
            #pragma multi_compile _ DYNAMICLIGHTMAP_ON
            // LOD Group が2つの LOD を混ぜている間だけ、Unity がこのキーワードを付けます。
            #pragma multi_compile _ LOD_FADE_CROSSFADE
            // 法線の詰め方（Accurate G-buffer normals がオンなら、八面体の形に詰めて精度を上げます）。
            #pragma multi_compile_fragment _ _GBUFFER_NORMALS_OCT
            // オンのとき、URP は深さも G バッファの5枚目に書いて、次のパスで直接読みます。
            #pragma multi_compile_fragment _ _RENDER_PASS_ENABLED
            #pragma multi_compile_local _ _RECEIVE_SHADOWS_OFF
            #pragma multi_compile_local_fragment _REFLECTIONS_URP _REFLECTIONS_MANUAL _REFLECTIONS_OFF
            #pragma shader_feature_local_fragment _ _RENDERING_CUTOUT _RENDERING_FADE _RENDERING_TRANSPARENT
            #pragma shader_feature_local_fragment _NORMAL_MAP
            #pragma shader_feature_local_fragment _METALLIC_MAP
            #pragma shader_feature_local_fragment _ _SMOOTHNESS_ALBEDO _SMOOTHNESS_METALLIC
            #pragma shader_feature_local_fragment _OCCLUSION_MAP
            #pragma shader_feature_local_fragment _EMISSION_MAP
            #pragma shader_feature_local_fragment _DETAIL_MASK
            #pragma shader_feature_local_fragment _DETAIL_ALBEDO_MAP
            #pragma shader_feature_local_fragment _DETAIL_NORMAL_MAP
            // 視差のキーワードです。高さの画像があるときだけ _PARALLAX_MAP をオンにします（頂点でも見る向きを作るので、両方のプログラムで使います）。
            #pragma shader_feature_local _PARALLAX_MAP
            #pragma shader_feature_local_fragment _PARALLAXMETHOD_OFFSET _PARALLAXMETHOD_LIMITED _PARALLAXMETHOD_RAYMARCH _PARALLAXMETHOD_INTERPOLATE _PARALLAXMETHOD_SEARCH

            #define BINORMAL_PER_FRAGMENT

            #include "MyLighting.hlsl"
            // 書き出す画面の形式を、シェーダーの変換に伝えます（URP の Lit と同じ）。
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
            Cull Back

            HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex MyShadowVertexProgram
            #pragma fragment MyShadowFragmentProgram
            // インスタンシングで描く版（INSTANCING_ON）も作ります。マテリアルの Enable GPU Instancing をオンにすると、Unity がこの版を使います。
            #pragma multi_compile_instancing
            // LOD を切り替えている割合（unity_LODFade）も、物ごとの表から読みます。原文の Unity 2017 では instancing_options lodfade が
            // 要りましたが、Unity 6 ではこれが既定です（やめるときに nolodfade を書きます）。
            #pragma multi_compile _ LOD_FADE_CROSSFADE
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
            #pragma target 3.5
            #pragma vertex MyDepthOnlyVertexProgram
            #pragma fragment MyDepthOnlyFragmentProgram
            // インスタンシングで描く版（INSTANCING_ON）も作ります。マテリアルの Enable GPU Instancing をオンにすると、Unity がこの版を使います。
            #pragma multi_compile_instancing
            // LOD を切り替えている割合（unity_LODFade）も、物ごとの表から読みます。原文の Unity 2017 では instancing_options lodfade が
            // 要りましたが、Unity 6 ではこれが既定です（やめるときに nolodfade を書きます）。
            #pragma multi_compile _ LOD_FADE_CROSSFADE
            #pragma shader_feature_local _RENDERING_CUTOUT
            #pragma shader_feature_local_fragment _SMOOTHNESS_ALBEDO

            #include "MyDepthOnly.hlsl"
            ENDHLSL
        }

        // 光を焼くときだけ使うパスです。面の色と発光を Unity に答えます（画面には描きません）。
        Pass
        {
            Name "Meta"
            Tags { "LightMode" = "Meta" }

            // UV2 に広げた面は、表と裏が入れ替わることがあるので、どちらの向きも描きます。
            Cull Off

            HLSLPROGRAM
            #pragma vertex MyLightmappingVertexProgram
            #pragma fragment MyLightmappingFragmentProgram
            #pragma shader_feature_local_fragment _METALLIC_MAP
            #pragma shader_feature_local_fragment _ _SMOOTHNESS_ALBEDO _SMOOTHNESS_METALLIC
            #pragma shader_feature_local_fragment _EMISSION_MAP
            #pragma shader_feature_local_fragment _DETAIL_MASK
            #pragma shader_feature_local_fragment _DETAIL_ALBEDO_MAP

            #include "MyLightmapping.hlsl"
            ENDHLSL
        }
    }

    CustomEditor "CSharpLearn.Rendering.Parallax.Editor.MyLightingShaderGUI"
}
