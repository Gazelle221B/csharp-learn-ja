// Adapted from Jasper Flick, Catlike Coding Rendering 10. Code license: MIT-0.
using System;
using UnityEngine;
using UnityEngine.Rendering;

namespace CSharpLearn.Rendering.MoreComplexity
{
    // なめらかさをどこから読むかです（第9回と同じ）。
    public enum SmoothnessSource
    {
        Uniform = 0,
        Albedo = 1,
        Metallic = 2,
    }

    // マテリアルのキーワードを切り替える関数です。インスペクター（MyLightingShaderGUI）と
    // シーンのスクリプト（Rendering10Scene）の両方が使います。
    public static class MoreComplexityKeywords
    {
        public const string SmoothnessAlbedo = "_SMOOTHNESS_ALBEDO";
        public const string SmoothnessMetallic = "_SMOOTHNESS_METALLIC";

        // 画像の欄と、その画像があるときだけオンにするキーワードの組です。
        public static readonly (string property, string keyword)[] TextureKeywords =
        {
            ("_NormalMap", "_NORMAL_MAP"),
            ("_MetallicMap", "_METALLIC_MAP"),
            ("_OcclusionMap", "_OCCLUSION_MAP"),
            ("_EmissionMap", "_EMISSION_MAP"),
            ("_DetailMask", "_DETAIL_MASK"),
            ("_DetailTex", "_DETAIL_ALBEDO_MAP"),
            ("_DetailNormalMap", "_DETAIL_NORMAL_MAP"),
        };

        public static void SetKeyword(Material material, string keyword, bool state)
        {
            // 先に名前の一覧（keywordSpace.keywordNames）で確かめます。ない名前で LocalKeyword を作ると、エラーのログが出るからです。
            if (Array.IndexOf(material.shader.keywordSpace.keywordNames, keyword) < 0)
            {
                throw new ArgumentException($"シェーダー {material.shader.name} にキーワード {keyword} がありません。", nameof(keyword));
            }
            material.SetKeyword(new LocalKeyword(material.shader, keyword), state);
        }

        public static string KeywordFor(string property)
        {
            foreach (var (name, keyword) in TextureKeywords)
            {
                if (name == property) return keyword;
            }
            throw new ArgumentException($"{property} に対応するキーワードはありません。", nameof(property));
        }

        // そのマテリアル自身の画像を見て、キーワードを合わせます。
        // 複数のマテリアルを同時に編集しても、画像のないマテリアルのキーワードはオンになりません。
        public static void SyncKeyword(Material material, string property) =>
            SetKeyword(material, KeywordFor(property), material.GetTexture(property) != null);

        public static void SyncTextureKeywords(Material material)
        {
            foreach (var (property, _) in TextureKeywords) SyncKeyword(material, property);
        }

        // 画像を入れて、キーワードもそろえます。null を渡すと画像を外してキーワードを切ります。
        public static void SetTexture(Material material, string property, Texture texture)
        {
            material.SetTexture(property, texture);
            SyncKeyword(material, property);
        }

        public static SmoothnessSource GetSmoothnessSource(Material material)
        {
            if (material.IsKeywordEnabled(SmoothnessAlbedo)) return SmoothnessSource.Albedo;
            if (material.IsKeywordEnabled(SmoothnessMetallic)) return SmoothnessSource.Metallic;
            return SmoothnessSource.Uniform;
        }

        public static void SetSmoothnessSource(Material material, SmoothnessSource source)
        {
            SetKeyword(material, SmoothnessAlbedo, source == SmoothnessSource.Albedo);
            SetKeyword(material, SmoothnessMetallic, source == SmoothnessSource.Metallic);
        }
    }
}
