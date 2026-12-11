// Adapted from Jasper Flick, Catlike Coding Rendering 20. Code license: MIT-0.
using UnityEditor;
using UnityEngine;

namespace CSharpLearn.Rendering.Parallax.Editor
{
    // 第19回の ShaderGUI に、視差の欄（高さの画像・強さ・ずらし方・回数）を足します。
    // 「Alpha Cutoff」は、Cutout のときと、Fade・Transparent で切り抜きの影を選んだときに出します。
    public sealed class MyLightingShaderGUI : ShaderGUI
    {
        static readonly GUIContent staticLabel = new GUIContent();

        MaterialEditor editor;
        MaterialProperty[] properties;
        Material target;
        // DoRenderingMode で決めて、DoMain で使います。
        bool shouldShowAlphaCutoff;

        public override void OnGUI(MaterialEditor editor, MaterialProperty[] properties)
        {
            this.editor = editor;
            this.properties = properties;
            target = editor.target as Material;
            DoRenderingMode();
            DoMain();
            DoSecondary();
            DoAdvanced();
        }

        // マテリアルを読み込んだときや、インスペクターで値を変えたときに Unity が呼びます。
        // 画像の有無と描画モードのキーワードから、キーワードと描く順番・色の混ぜ方を決め直します。
        public override void ValidateMaterial(Material material)
        {
            ParallaxKeywords.SyncTextureKeywords(material);
            ParallaxKeywords.SetRenderingMode(material, ParallaxKeywords.GetRenderingMode(material));
            // ずらし方は、欄の値（_ParallaxMethod）に合わせてキーワードを1つだけオンにします。
            ParallaxKeywords.SetParallaxMethod(material, (ParallaxMethod)Mathf.Clamp((int)material.GetFloat("_ParallaxMethod"), 0, 4));
        }

        MaterialProperty FindProperty(string name) => FindProperty(name, properties);

        static GUIContent MakeLabel(string text, string tooltip = null)
        {
            staticLabel.text = text;
            staticLabel.tooltip = tooltip;
            return staticLabel;
        }

        static GUIContent MakeLabel(MaterialProperty property, string tooltip = null) =>
            MakeLabel(property.displayName, tooltip);

        void DoRenderingMode()
        {
            RenderingMode mode = ParallaxKeywords.GetRenderingMode(target);
            bool mixed = false;
            foreach (Material material in editor.targets)
            {
                mixed |= ParallaxKeywords.GetRenderingMode(material) != mode;
            }
            shouldShowAlphaCutoff = mode == RenderingMode.Cutout && !mixed;

            EditorGUI.showMixedValue = mixed;
            EditorGUI.BeginChangeCheck();
            mode = (RenderingMode)EditorGUILayout.EnumPopup(MakeLabel("Rendering Mode"), mode);
            EditorGUI.showMixedValue = false;
            if (EditorGUI.EndChangeCheck())
            {
                RecordAction("Rendering Mode");
                // 選んでいる全部のマテリアルに、同じ描画モードの設定を入れます。
                foreach (Material material in editor.targets) ParallaxKeywords.SetRenderingMode(material, mode);
            }
            if (!mixed && ParallaxKeywords.IsTransparent(mode)) DoShadowMode();
        }

        void DoShadowMode()
        {
            ShadowMode shadows = ParallaxKeywords.GetShadowMode(target);
            bool mixed = false;
            foreach (Material material in editor.targets)
            {
                mixed |= ParallaxKeywords.GetShadowMode(material) != shadows;
            }
            EditorGUI.indentLevel += 1;
            EditorGUI.showMixedValue = mixed;
            EditorGUI.BeginChangeCheck();
            shadows = (ShadowMode)EditorGUILayout.EnumPopup(MakeLabel("Shadows", "Semitransparent, Cutout or no shadows"), shadows);
            EditorGUI.showMixedValue = false;
            if (EditorGUI.EndChangeCheck())
            {
                RecordAction("Shadows");
                foreach (Material material in editor.targets) ParallaxKeywords.SetShadowMode(material, shadows);
            }
            EditorGUI.indentLevel -= 1;
            // 切り抜きの影は Alpha Cutoff で切り抜くので、その欄も出します。
            if (!mixed && shadows == ShadowMode.Cutout) shouldShowAlphaCutoff = true;
        }

        void DoMain()
        {
            GUILayout.Label("Main Maps", EditorStyles.boldLabel);
            MaterialProperty mainTex = FindProperty("_MainTex");
            editor.TexturePropertySingleLine(MakeLabel(mainTex, "Albedo (RGB) and Transparency (A)"), mainTex, FindProperty("_Tint"));
            if (shouldShowAlphaCutoff) DoAlphaCutoff();
            DoMetallic();
            DoSmoothness();
            DoNormals();
            DoParallax();
            DoOcclusion();
            DoEmission();
            DoDetailMask();
            editor.TextureScaleOffsetProperty(mainTex);
        }

        void DoAlphaCutoff()
        {
            MaterialProperty slider = FindProperty("_Cutoff");
            EditorGUI.indentLevel += 2;
            editor.ShaderProperty(slider, MakeLabel(slider));
            EditorGUI.indentLevel -= 2;
        }

        void DoNormals()
        {
            MaterialProperty map = FindProperty("_NormalMap");
            EditorGUI.BeginChangeCheck();
            editor.TexturePropertySingleLine(MakeLabel(map), map, map.textureValue ? FindProperty("_BumpScale") : null);
            if (EditorGUI.EndChangeCheck()) SyncKeyword(map);
        }

        // 高さの画像と、その強さです。画像があるときだけ、ずらし方と、その方法で使う値の欄を出します。
        void DoParallax()
        {
            MaterialProperty map = FindProperty("_ParallaxMap");
            EditorGUI.BeginChangeCheck();
            editor.TexturePropertySingleLine(MakeLabel(map, "Parallax (G)"), map,
                map.textureValue ? FindProperty("_ParallaxStrength") : null);
            if (EditorGUI.EndChangeCheck()) SyncKeyword(map);
            if (!map.textureValue) return;
            EditorGUI.indentLevel += 2;
            // KeywordEnum の欄なので、選んだ方法のキーワードを Unity が切り替えます。
            MaterialProperty method = FindProperty("_ParallaxMethod");
            editor.ShaderProperty(method, MakeLabel("Method"));
            var current = (ParallaxMethod)(int)method.floatValue;
            if (current != ParallaxMethod.Limited) editor.ShaderProperty(FindProperty("_ParallaxBias"), MakeLabel("Bias"));
            if (current >= ParallaxMethod.Raymarch) editor.ShaderProperty(FindProperty("_ParallaxSteps"), MakeLabel("Steps"));
            EditorGUI.indentLevel -= 2;
        }

        void DoMetallic()
        {
            MaterialProperty map = FindProperty("_MetallicMap");
            EditorGUI.BeginChangeCheck();
            editor.TexturePropertySingleLine(MakeLabel(map, "Metallic (R)"), map,
                map.textureValue ? null : FindProperty("_Metallic"));
            if (EditorGUI.EndChangeCheck()) SyncKeyword(map);
        }

        void DoSmoothness()
        {
            SmoothnessSource source = ParallaxKeywords.GetSmoothnessSource(target);
            bool mixed = false;
            foreach (Material material in editor.targets)
            {
                mixed |= ParallaxKeywords.GetSmoothnessSource(material) != source;
            }
            MaterialProperty slider = FindProperty("_Smoothness");
            EditorGUI.indentLevel += 2;
            editor.ShaderProperty(slider, MakeLabel(slider));
            EditorGUI.indentLevel += 1;
            EditorGUI.showMixedValue = mixed;
            EditorGUI.BeginChangeCheck();
            source = (SmoothnessSource)EditorGUILayout.EnumPopup(MakeLabel("Source"), source);
            EditorGUI.showMixedValue = false;
            if (EditorGUI.EndChangeCheck())
            {
                RecordAction("Smoothness Source");
                foreach (Material material in editor.targets) ParallaxKeywords.SetSmoothnessSource(material, source);
            }
            EditorGUI.indentLevel -= 3;
        }

        void DoOcclusion()
        {
            MaterialProperty map = FindProperty("_OcclusionMap");
            EditorGUI.BeginChangeCheck();
            editor.TexturePropertySingleLine(MakeLabel(map, "Occlusion (G)"), map,
                map.textureValue ? FindProperty("_OcclusionStrength") : null);
            if (EditorGUI.EndChangeCheck()) SyncKeyword(map);
        }

        void DoEmission()
        {
            MaterialProperty map = FindProperty("_EmissionMap");
            EditorGUI.BeginChangeCheck();
            editor.TexturePropertyWithHDRColor(MakeLabel(map, "Emission (RGB)"), map, FindProperty("_EmissionColor"), false);
            if (EditorGUI.EndChangeCheck()) SyncKeyword(map);
            // Global Illumination の欄（None・Realtime・Baked）です。Unity の標準の欄をそのまま出します。
            EditorGUI.BeginChangeCheck();
            editor.LightmapEmissionProperty(2);
            if (EditorGUI.EndChangeCheck())
            {
                foreach (Material material in editor.targets)
                {
                    ParallaxKeywords.SetEmissionGI(material, material.globalIlluminationFlags);
                }
            }
        }

        void DoDetailMask()
        {
            MaterialProperty mask = FindProperty("_DetailMask");
            EditorGUI.BeginChangeCheck();
            editor.TexturePropertySingleLine(MakeLabel(mask, "Detail Mask (A)"), mask);
            if (EditorGUI.EndChangeCheck()) SyncKeyword(mask);
        }

        void DoSecondary()
        {
            GUILayout.Label("Secondary Maps", EditorStyles.boldLabel);
            MaterialProperty detailTex = FindProperty("_DetailTex");
            EditorGUI.BeginChangeCheck();
            editor.TexturePropertySingleLine(MakeLabel(detailTex, "Albedo (RGB), gray keeps the color"), detailTex);
            if (EditorGUI.EndChangeCheck()) SyncKeyword(detailTex);
            DoSecondaryNormals();
            editor.TextureScaleOffsetProperty(detailTex);
        }

        void DoSecondaryNormals()
        {
            MaterialProperty map = FindProperty("_DetailNormalMap");
            EditorGUI.BeginChangeCheck();
            editor.TexturePropertySingleLine(MakeLabel(map), map,
                map.textureValue ? FindProperty("_DetailBumpScale") : null);
            if (EditorGUI.EndChangeCheck()) SyncKeyword(map);
        }

        void DoAdvanced()
        {
            GUILayout.Label("Advanced Options", EditorStyles.boldLabel);
            editor.ShaderProperty(FindProperty("_ReceiveShadowsOff"), MakeLabel("Receive Shadows Off"));
            editor.ShaderProperty(FindProperty("_Reflections"), MakeLabel("Reflections"));
            // 霧の濃さを、カメラからの距離で決めるか（オン）、深度で決めるか（オフ）です。[Toggle] がキーワードも切り替えます。
            editor.ShaderProperty(FindProperty("_FogDistance"), MakeLabel("Fog By Distance"));
            // マテリアルの enableInstancing の欄です。シェーダーに multi_compile_instancing があるときだけ出ます。
            // 同じ欄は URP の Lit のインスペクターにもあります。
            editor.EnableInstancingField();
        }

        // 選んでいる全部のマテリアルについて、それぞれ自分の画像を見てキーワードを決めます（第10回と同じ）。
        void SyncKeyword(MaterialProperty property)
        {
            foreach (Material material in editor.targets) ParallaxKeywords.SyncKeyword(material, property.name);
        }

        void RecordAction(string label) => editor.RegisterPropertyChangeUndo(label);
    }
}
