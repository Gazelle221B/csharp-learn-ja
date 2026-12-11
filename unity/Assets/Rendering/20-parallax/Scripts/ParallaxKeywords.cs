// Adapted from Jasper Flick, Catlike Coding Rendering 20. Code license: MIT-0.
using System;
using UnityEngine;
using UnityEngine.Rendering;

namespace CSharpLearn.Rendering.Parallax
{
    // なめらかさをどこから読むかです（第9回と同じ）。
    public enum SmoothnessSource
    {
        Uniform = 0,
        Albedo = 1,
        Metallic = 2,
    }

    // 視差で UV をずらす方法です。数字はシェーダーの _ParallaxMethod の値（KeywordEnum の並び順）と同じです。
    public enum ParallaxMethod
    {
        // 高さを1回だけ読んで、見る向きに合わせてずらします。
        Offset = 0,
        // Offset と同じですが、見る向きの z で割りません（ずらす量に上限があります）。
        Limited = 1,
        // 光線を少しずつ進めて、高さの画像より下に入った所を探します。
        Raymarch = 2,
        // Raymarch の最後の2点の間を、直線でつないで交わる所を求めます。
        Interpolate = 3,
        // Raymarch の最後の2点の間を、半分ずつに分けて探します。
        Search = 4,
    }

    // 描画モードです。Opaque は不透明、Cutout は切り抜き、Fade は全体を薄く、Transparent はガラスのように反射を残します。
    public enum RenderingMode
    {
        Opaque = 0,
        Cutout = 1,
        Fade = 2,
        Transparent = 3,
    }

    // Fade と Transparent の影の種類です。Semitransparent は点を間引いた半透明の影、Cutout は切り抜きの影、Off は影なしです。
    public enum ShadowMode
    {
        Semitransparent = 0,
        Cutout = 1,
        Off = 2,
    }

    // 描画モードごとに、描く順番の番号（RenderQueue）、種類の札（RenderType）、色の混ぜ方、深さを書くかを決めます。
    public readonly struct RenderingSettings
    {
        public readonly RenderQueue queue;
        public readonly string renderType;
        public readonly BlendMode srcBlend;
        public readonly BlendMode dstBlend;
        public readonly bool zWrite;

        public RenderingSettings(RenderQueue queue, string renderType, BlendMode srcBlend, BlendMode dstBlend, bool zWrite)
        {
            this.queue = queue;
            this.renderType = renderType;
            this.srcBlend = srcBlend;
            this.dstBlend = dstBlend;
            this.zWrite = zWrite;
        }
    }

    // マテリアルのキーワードと描画モードを切り替える関数です。インスペクター（MyLightingShaderGUI）と
    // シーンのスクリプト（Rendering20Scene）の両方が使います。
    public static class ParallaxKeywords
    {
        public const string SmoothnessAlbedo = "_SMOOTHNESS_ALBEDO";
        public const string SmoothnessMetallic = "_SMOOTHNESS_METALLIC";
        public const string RenderingCutout = "_RENDERING_CUTOUT";
        public const string RenderingFade = "_RENDERING_FADE";
        public const string RenderingTransparent = "_RENDERING_TRANSPARENT";
        public const string SemitransparentShadows = "_SEMITRANSPARENT_SHADOWS";
        public const string ShadowCasterPass = "ShadowCaster";
        public const string ParallaxMap = "_PARALLAX_MAP";

        // ParallaxMethod の番号の順に並べた、シェーダーのキーワードです（KeywordEnum が作る名前：プロパティ名 + _ + 選択肢）。
        public static readonly string[] ParallaxMethodKeywords =
        {
            "_PARALLAXMETHOD_OFFSET",
            "_PARALLAXMETHOD_LIMITED",
            "_PARALLAXMETHOD_RAYMARCH",
            "_PARALLAXMETHOD_INTERPOLATE",
            "_PARALLAXMETHOD_SEARCH",
        };
        static readonly int ParallaxMethodId = Shader.PropertyToID("_ParallaxMethod");

        // シェーダーの bayer4x4 と同じ 4 × 4 の Bayer 行列です。図とテストが、シェーダーと同じしきい値を使えるようにします。
        public static readonly int[] Bayer4x4 =
        {
             0,  8,  2, 10,
            12,  4, 14,  6,
             3, 11,  1,  9,
            15,  7, 13,  5,
        };

        static readonly int SrcBlendId = Shader.PropertyToID("_SrcBlend");
        static readonly int DstBlendId = Shader.PropertyToID("_DstBlend");
        static readonly int ZWriteId = Shader.PropertyToID("_ZWrite");

        // RenderingMode の番号の順に並べた設定です。
        // Opaque の RenderType は空文字です。空なら、シェーダーの Tags に書いた "Opaque" をそのまま使います。
        public static readonly RenderingSettings[] Modes =
        {
            new RenderingSettings(RenderQueue.Geometry, "", BlendMode.One, BlendMode.Zero, true),
            new RenderingSettings(RenderQueue.AlphaTest, "TransparentCutout", BlendMode.One, BlendMode.Zero, true),
            new RenderingSettings(RenderQueue.Transparent, "Transparent", BlendMode.SrcAlpha, BlendMode.OneMinusSrcAlpha, false),
            new RenderingSettings(RenderQueue.Transparent, "Transparent", BlendMode.One, BlendMode.OneMinusSrcAlpha, false),
        };

        // 画像の欄と、その画像があるときだけオンにするキーワードの組です（第10回と同じ）。
        public static readonly (string property, string keyword)[] TextureKeywords =
        {
            ("_NormalMap", "_NORMAL_MAP"),
            ("_MetallicMap", "_METALLIC_MAP"),
            ("_OcclusionMap", "_OCCLUSION_MAP"),
            ("_EmissionMap", "_EMISSION_MAP"),
            ("_DetailMask", "_DETAIL_MASK"),
            ("_DetailTex", "_DETAIL_ALBEDO_MAP"),
            ("_DetailNormalMap", "_DETAIL_NORMAL_MAP"),
            // 第20回：高さの画像があるときだけ、視差の計算をします。
            ("_ParallaxMap", ParallaxMap),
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

        public static RenderingMode GetRenderingMode(Material material)
        {
            if (material.IsKeywordEnabled(RenderingCutout)) return RenderingMode.Cutout;
            if (material.IsKeywordEnabled(RenderingFade)) return RenderingMode.Fade;
            if (material.IsKeywordEnabled(RenderingTransparent)) return RenderingMode.Transparent;
            return RenderingMode.Opaque;
        }

        // キーワードと、描く順番・種類の札・色の混ぜ方・深さの書き込みを、まとめて切り替えます。
        public static void SetRenderingMode(Material material, RenderingMode mode)
        {
            SetKeyword(material, RenderingCutout, mode == RenderingMode.Cutout);
            SetKeyword(material, RenderingFade, mode == RenderingMode.Fade);
            SetKeyword(material, RenderingTransparent, mode == RenderingMode.Transparent);
            RenderingSettings settings = Modes[(int)mode];
            // renderQueue に入れた値は、シェーダーの Queue より優先されます。
            material.renderQueue = (int)settings.queue;
            material.SetOverrideTag("RenderType", settings.renderType);
            material.SetFloat(SrcBlendId, (float)settings.srcBlend);
            material.SetFloat(DstBlendId, (float)settings.dstBlend);
            material.SetFloat(ZWriteId, settings.zWrite ? 1f : 0f);
            // 影の種類は Fade と Transparent だけで選びます。Opaque と Cutout は、いつも影を落とします。
            if (mode == RenderingMode.Opaque || mode == RenderingMode.Cutout) material.SetShaderPassEnabled(ShadowCasterPass, true);
        }

        public static bool IsTransparent(RenderingMode mode) => mode == RenderingMode.Fade || mode == RenderingMode.Transparent;

        // 影を落とすパスが止まっていれば Off、キーワードがオンなら Semitransparent、どちらでもなければ Cutout です。
        public static ShadowMode GetShadowMode(Material material)
        {
            if (!material.GetShaderPassEnabled(ShadowCasterPass)) return ShadowMode.Off;
            return material.IsKeywordEnabled(SemitransparentShadows) ? ShadowMode.Semitransparent : ShadowMode.Cutout;
        }

        // Off では、影を落とすパス（ShadowCaster）をマテリアルごと止めます。URP の Lit も、透明なマテリアルでこのパスを止めます。
        public static void SetShadowMode(Material material, ShadowMode mode)
        {
            SetKeyword(material, SemitransparentShadows, mode == ShadowMode.Semitransparent);
            material.SetShaderPassEnabled(ShadowCasterPass, mode != ShadowMode.Off);
        }

        // 画素の位置 (x, y) のしきい値（0〜1）です。シェーダーの DitherThreshold と同じ計算です。
        public static float DitherThreshold(int x, int y) => (Bayer4x4[(y % 4) * 4 + x % 4] + 0.5f) / 16f;

        public static string KeywordFor(string property)
        {
            foreach (var (name, keyword) in TextureKeywords)
            {
                if (name == property) return keyword;
            }
            throw new ArgumentException($"{property} に対応するキーワードはありません。", nameof(property));
        }

        // そのマテリアル自身の画像を見て、キーワードを合わせます（第10回と同じ）。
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

        // 自分で光る色を、焼いた光に入れるかどうかです。Baked なら焼くときに Meta パスの Emission が使われます。
        // Unity は発光の色が黒いマテリアルに「黒いので焼かなくてよい」という印（EmissiveIsBlack）を付けます。
        // 色を後から変えたときに焼き漏れないよう、この印は外しておきます（Catlike Coding と同じ）。
        public static void SetEmissionGI(Material material, MaterialGlobalIlluminationFlags flags)
        {
            material.globalIlluminationFlags = flags & ~MaterialGlobalIlluminationFlags.EmissiveIsBlack;
        }

        public static ParallaxMethod GetParallaxMethod(Material material)
        {
            for (int i = ParallaxMethodKeywords.Length - 1; i > 0; i--)
            {
                if (material.IsKeywordEnabled(ParallaxMethodKeywords[i])) return (ParallaxMethod)i;
            }
            return ParallaxMethod.Offset;
        }

        // キーワードと、インスペクターの欄の値（_ParallaxMethod）を、そろえて切り替えます。
        // shader_feature のキーワードなので、実行中に切り替えて効くのはエディターの中だけです。
        // ビルドしたゲームには、マテリアルで使っている組み合わせの版しか入りません。
        public static void SetParallaxMethod(Material material, ParallaxMethod method)
        {
            for (int i = 0; i < ParallaxMethodKeywords.Length; i++)
            {
                SetKeyword(material, ParallaxMethodKeywords[i], i == (int)method);
            }
            material.SetFloat(ParallaxMethodId, (float)method);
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
