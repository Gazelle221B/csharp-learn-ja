// Adapted from Jasper Flick, Catlike Coding Rendering 10. Code license: MIT-0.
using UnityEditor;
using UnityEngine;

namespace CSharpLearn.Rendering.MoreComplexity.Editor
{
    // 第9回の ShaderGUI に、遮蔽と細部マスクの欄を足し、複数のマテリアルを同時に編集できるようにしたものです。
    public sealed class MyLightingShaderGUI : ShaderGUI
    {
        static readonly GUIContent staticLabel = new GUIContent();

        MaterialEditor editor;
        MaterialProperty[] properties;
        Material target;

        public override void OnGUI(MaterialEditor editor, MaterialProperty[] properties)
        {
            this.editor = editor;
            this.properties = properties;
            target = editor.target as Material;
            DoMain();
            DoSecondary();
            DoAdvanced();
        }

        // マテリアルを読み込んだときや、インスペクターで値を変えたときに Unity が呼びます。
        // 画像の有無からキーワードを決め直すので、前の版のシェーダーで作ったマテリアルも正しい形で描かれます。
        public override void ValidateMaterial(Material material)
        {
            MoreComplexityKeywords.SyncTextureKeywords(material);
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

        void DoMain()
        {
            GUILayout.Label("Main Maps", EditorStyles.boldLabel);
            MaterialProperty mainTex = FindProperty("_MainTex");
            editor.TexturePropertySingleLine(MakeLabel(mainTex, "Albedo (RGB)"), mainTex, FindProperty("_Tint"));
            DoMetallic();
            DoSmoothness();
            DoNormals();
            DoOcclusion();
            DoEmission();
            DoDetailMask();
            editor.TextureScaleOffsetProperty(mainTex);
        }

        void DoNormals()
        {
            MaterialProperty map = FindProperty("_NormalMap");
            EditorGUI.BeginChangeCheck();
            editor.TexturePropertySingleLine(MakeLabel(map), map, map.textureValue ? FindProperty("_BumpScale") : null);
            if (EditorGUI.EndChangeCheck()) SyncKeyword(map);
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
            SmoothnessSource source = MoreComplexityKeywords.GetSmoothnessSource(target);
            // 選んだマテリアルの読み元がばらばらなら、欄に「—」を出します。
            bool mixed = false;
            foreach (Material material in editor.targets)
            {
                mixed |= MoreComplexityKeywords.GetSmoothnessSource(material) != source;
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
                foreach (Material material in editor.targets) MoreComplexityKeywords.SetSmoothnessSource(material, source);
            }
            EditorGUI.indentLevel -= 3;
        }

        void DoOcclusion()
        {
            MaterialProperty map = FindProperty("_OcclusionMap");
            EditorGUI.BeginChangeCheck();
            // 金属度とは逆に、画像があるときだけ強さのスライダーを並べます（画像がなければ強さは使わないため）。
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
        }

        // 選んでいる全部のマテリアル（editor.targets）について、それぞれ自分の画像を見てキーワードを決めます。
        // 1つ目のマテリアルの画像で全部を決めると、強さの欄を動かしただけで、画像のないマテリアルまでオンになります。
        void SyncKeyword(MaterialProperty property)
        {
            foreach (Material material in editor.targets) MoreComplexityKeywords.SyncKeyword(material, property.name);
        }

        void RecordAction(string label) => editor.RegisterPropertyChangeUndo(label);
    }
}
