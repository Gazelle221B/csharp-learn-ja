// Adapted from Jasper Flick, Catlike Coding Rendering 9. Code license: MIT-0.
using UnityEditor;
using UnityEngine;

namespace CSharpLearn.Rendering.ComplexMaterials.Editor
{
    // マテリアルのインスペクターを自分で描きます。シェーダーの最後の CustomEditor でこのクラスを指定します。
    // Editor 用のアセンブリ（includePlatforms: Editor）に入れるので、ゲームのビルドには含まれません。
    public sealed class MyLightingShaderGUI : ShaderGUI
    {
        // ラベルは毎回作らず、1つを使い回します。
        static readonly GUIContent staticLabel = new GUIContent();

        // ShaderGUI は元に戻す操作などで作り直されることがあるので、OnGUI のたびに受け取った値を覚え直します。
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
            // 画像の欄の右に、色（Tint）を同じ1行で並べます。
            editor.TexturePropertySingleLine(MakeLabel(mainTex, "Albedo (RGB)"), mainTex, FindProperty("_Tint"));
            DoMetallic();
            DoSmoothness();
            DoNormals();
            DoEmission();
            editor.TextureScaleOffsetProperty(mainTex);
        }

        void DoNormals()
        {
            MaterialProperty map = FindProperty("_NormalMap");
            // 法線マップがあるときだけ、強さ（Bump Scale）を並べます。
            editor.TexturePropertySingleLine(MakeLabel(map), map, map.textureValue ? FindProperty("_BumpScale") : null);
        }

        void DoMetallic()
        {
            MaterialProperty map = FindProperty("_MetallicMap");
            // 変わったかどうかを調べ始めます。この間の欄が変わると、EndChangeCheck が true を返します。
            EditorGUI.BeginChangeCheck();
            // 画像があるときはスライダーを隠します（画像の R をそのまま使い、スライダーは使わないため）。
            editor.TexturePropertySingleLine(MakeLabel(map, "Metallic (R)"), map,
                map.textureValue ? null : FindProperty("_Metallic"));
            if (EditorGUI.EndChangeCheck())
            {
                SetKeyword(ComplexMaterialKeywords.MetallicMap, map.textureValue != null);
            }
        }

        void DoSmoothness()
        {
            SmoothnessSource source = ComplexMaterialKeywords.GetSmoothnessSource(target);
            MaterialProperty slider = FindProperty("_Smoothness");
            EditorGUI.indentLevel += 2;
            editor.ShaderProperty(slider, MakeLabel(slider));
            EditorGUI.indentLevel += 1;
            EditorGUI.BeginChangeCheck();
            source = (SmoothnessSource)EditorGUILayout.EnumPopup(MakeLabel("Source"), source);
            if (EditorGUI.EndChangeCheck())
            {
                // EnumPopup は元に戻す操作を記録しないので、キーワードを変える前に自分で記録します。
                RecordAction("Smoothness Source");
                ComplexMaterialKeywords.SetSmoothnessSource(target, source);
            }
            EditorGUI.indentLevel -= 3;
        }

        void DoEmission()
        {
            MaterialProperty map = FindProperty("_EmissionMap");
            EditorGUI.BeginChangeCheck();
            // 色の欄は、シェーダーの [HDR] を見て、1 より明るい色を選べる窓を開きます。最後の false は A を隠します。
            editor.TexturePropertyWithHDRColor(MakeLabel(map, "Emission (RGB)"), map, FindProperty("_EmissionColor"), false);
            if (EditorGUI.EndChangeCheck())
            {
                SetKeyword(ComplexMaterialKeywords.EmissionMap, map.textureValue != null);
            }
        }

        void DoSecondary()
        {
            GUILayout.Label("Secondary Maps", EditorStyles.boldLabel);
            MaterialProperty detailTex = FindProperty("_DetailTex");
            editor.TexturePropertySingleLine(MakeLabel(detailTex, "Albedo (RGB), gray keeps the color"), detailTex);
            DoSecondaryNormals();
            editor.TextureScaleOffsetProperty(detailTex);
        }

        void DoSecondaryNormals()
        {
            MaterialProperty map = FindProperty("_DetailNormalMap");
            editor.TexturePropertySingleLine(MakeLabel(map), map,
                map.textureValue ? FindProperty("_DetailBumpScale") : null);
        }

        void DoAdvanced()
        {
            GUILayout.Label("Advanced Options", EditorStyles.boldLabel);
            // [Toggle] と [KeywordEnum] の欄は、ShaderProperty がキーワードの切り替えまで済ませます。
            editor.ShaderProperty(FindProperty("_ReceiveShadowsOff"), MakeLabel("Receive Shadows Off"));
            editor.ShaderProperty(FindProperty("_Reflections"), MakeLabel("Reflections"));
        }

        // この回では、インスペクターに表示している1つ目のマテリアル（target）だけを切り替えます。
        // 複数のマテリアルを同時に選んだときの扱いは第10回で直します。
        void SetKeyword(string keyword, bool state) => ComplexMaterialKeywords.SetKeyword(target, keyword, state);

        void RecordAction(string label) => editor.RegisterPropertyChangeUndo(label);
    }
}
