// Adapted from Jasper Flick, Catlike Coding Rendering 9. Code license: MIT-0.
using System;
using UnityEngine;
using UnityEngine.Rendering;

namespace CSharpLearn.Rendering.ComplexMaterials
{
    // なめらかさをどこから読むかです。Uniform はスライダーの値だけ、Albedo は Albedo の画像の A、
    // Metallic は金属度の画像の A にスライダーの値を掛けます。
    public enum SmoothnessSource
    {
        Uniform = 0,
        Albedo = 1,
        Metallic = 2,
    }

    // マテリアルのキーワードを切り替える関数です。インスペクター（MyLightingShaderGUI）と
    // シーンのスクリプト（Rendering09Scene）の両方が使います。
    public static class ComplexMaterialKeywords
    {
        public const string MetallicMap = "_METALLIC_MAP";
        public const string SmoothnessAlbedo = "_SMOOTHNESS_ALBEDO";
        public const string SmoothnessMetallic = "_SMOOTHNESS_METALLIC";
        public const string EmissionMap = "_EMISSION_MAP";

        // シェーダーが宣言したキーワード（LocalKeyword）を名前で探して、オンかオフにします。
        // 名前を打ち間違えたときに気付けるように、シェーダーにない名前は例外にします。
        public static void SetKeyword(Material material, string keyword, bool state)
        {
            // 先に名前の一覧（keywordSpace.keywordNames）で確かめます。ない名前で LocalKeyword を作ると、エラーのログが出るからです。
            if (Array.IndexOf(material.shader.keywordSpace.keywordNames, keyword) < 0)
            {
                throw new ArgumentException($"シェーダー {material.shader.name} にキーワード {keyword} がありません。", nameof(keyword));
            }
            material.SetKeyword(new LocalKeyword(material.shader, keyword), state);
        }

        public static SmoothnessSource GetSmoothnessSource(Material material)
        {
            if (material.IsKeywordEnabled(SmoothnessAlbedo)) return SmoothnessSource.Albedo;
            if (material.IsKeywordEnabled(SmoothnessMetallic)) return SmoothnessSource.Metallic;
            return SmoothnessSource.Uniform;
        }

        // 2つのキーワードのうち、多くても1つだけをオンにします。
        public static void SetSmoothnessSource(Material material, SmoothnessSource source)
        {
            SetKeyword(material, SmoothnessAlbedo, source == SmoothnessSource.Albedo);
            SetKeyword(material, SmoothnessMetallic, source == SmoothnessSource.Metallic);
        }
    }
}
