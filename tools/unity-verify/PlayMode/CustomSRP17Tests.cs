using System.Collections;
using NUnit.Framework;
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.TestTools;
using S = CSharpLearn.CustomSRP.Fxaa;

namespace UnityVerify
{
    public sealed class CustomSRP17Tests : CustomSRPRenderingFixture
    {
        S.CustomRenderPipelineAsset Settings => (S.CustomRenderPipelineAsset)Pipeline;
        protected override RenderPipelineAsset CreatePipeline() => ScriptableObject.CreateInstance<S.CustomRenderPipelineAsset>();
        protected override string ShaderName => "Custom SRP/17 Unlit";

        [SetUp]
        public void ConfigureAntiAliasing()
        {
            var post = Track(ScriptableObject.CreateInstance<S.PostFXSettings>());
            post.ToneMapping = S.PostFXSettings.ToneMappingMode.None;
            var bloom = post.Bloom;
            bloom.Intensity = 0f;
            post.Bloom = bloom;
            Settings.PostFX = post;
            Camera.gameObject.AddComponent<S.CustomRenderPipelineCamera>().Settings.AllowFXAA = true;
            Settings.FXAA = new S.FXAASettings {
                Enabled = true, FixedThreshold = .0312f, RelativeThreshold = .063f,
                SubpixelBlending = 1f, Quality = S.FXAASettings.QualityPreset.High
            };
        }

        MeshRenderer DiagonalEdge()
        {
            var surface = Quad(Color.white);
            surface.transform.localScale = Vector3.one * 2.5f;
            surface.transform.rotation = Quaternion.Euler(0f, 0f, 23f);
            return surface;
        }

        void EnableFXAA(bool enabled)
        {
            var fxaa = Settings.FXAA;
            fxaa.Enabled = enabled;
            Settings.FXAA = fxaa;
        }

        static int DifferentPixels(Color[] first, Color[] second, float tolerance = .02f)
        {
            int count = 0;
            for (int i = 0; i < first.Length; i++)
                if (Mathf.Abs(first[i].r - second[i].r) > tolerance) count++;
            return count;
        }

        [UnityTest]
        public IEnumerator CustomSRP17_同じ色が続く面はFXAAを通しても色を保つ()
        {
            var color = new Color(.23f, .46f, .71f);
            Quad(color);
            yield return Frames();
            AssertColor(Pixel(), color, .016f);
        }

        [UnityTest]
        public IEnumerator CustomSRP17_FXAAは斜めの輪郭に中間の色を作る()
        {
            DiagonalEdge();
            EnableFXAA(false);
            yield return Frames();
            Color[] aliased = Pixels();
            EnableFXAA(true);
            yield return Frames();
            Color[] smoothed = Pixels();
            Assert.That(DifferentPixels(aliased, smoothed), Is.GreaterThan(20));
            int intermediate = 0;
            foreach (Color pixel in smoothed)
                if (pixel.r > .04f && pixel.r < .96f) intermediate++;
            Assert.That(intermediate, Is.GreaterThan(20));
        }

        [UnityTest]
        public IEnumerator CustomSRP17_明るさの差のしきい値より小さい輪郭は処理しない()
        {
            var surface = DiagonalEdge();
            surface.sharedMaterial.SetColor("_BaseColor", new Color(.1f, .1f, .1f));
            Camera.backgroundColor = new Color(.08f, .08f, .08f);
            EnableFXAA(false);
            yield return Frames();
            Color[] original = Pixels();
            var fxaa = Settings.FXAA;
            fxaa.Enabled = true;
            fxaa.FixedThreshold = 0f;
            fxaa.RelativeThreshold = 0f;
            Settings.FXAA = fxaa;
            yield return Frames();
            Assert.That(DifferentPixels(original, Pixels(), .002f), Is.GreaterThan(10));
            fxaa.FixedThreshold = .0833f;
            Settings.FXAA = fxaa;
            yield return Frames();
            Assert.That(DifferentPixels(original, Pixels(), .002f), Is.Zero);
        }

        [UnityTest]
        public IEnumerator CustomSRP17_カメラごとにFXAAを無効にできる()
        {
            DiagonalEdge();
            EnableFXAA(false);
            yield return Frames();
            Color[] original = Pixels();
            EnableFXAA(true);
            yield return Frames();
            Assert.That(DifferentPixels(original, Pixels()), Is.GreaterThan(20));
            Camera.GetComponent<S.CustomRenderPipelineCamera>().Settings.AllowFXAA = false;
            yield return Frames();
            Assert.That(DifferentPixels(original, Pixels()), Is.Zero);
        }

        [UnityTest]
        public IEnumerator CustomSRP17_アルファを保つカメラは材質の透け具合を輝度で置き換えない()
        {
            Camera.GetComponent<S.CustomRenderPipelineCamera>().Settings.KeepAlpha = true;
            Camera.backgroundColor = Color.clear;
            Material surface = Material(new Color(.8f, .3f, .1f, .35f));
            Transparent(surface);
            surface.SetFloat("_SrcBlend", (float)BlendMode.One);
            surface.SetFloat("_DstBlend", (float)BlendMode.Zero);
            Quad(Color.white, material: surface);
            yield return Frames();
            var previous = RenderTexture.active;
            var image = Track(new Texture2D(Size, Size, TextureFormat.RGBA32, false, true));
            try
            {
                RenderTexture.active = Target;
                image.ReadPixels(new Rect(0, 0, Size, Size), 0, 0);
                image.Apply();
                Assert.That(image.GetPixel(Size / 2, Size / 2).a, Is.EqualTo(.35f).Within(.016f));
            }
            finally { RenderTexture.active = previous; }
        }

        [UnityTest]
        public IEnumerator CustomSRP17_FXAAの後に元のURPで描ける()
        {
            Quad(Color.red);
            yield return Frames();
            AssertColor(Pixel(), Color.red);
            RestorePipeline();
            Quad(Color.green, -2f, Material(Color.green, "Universal Render Pipeline/Unlit"));
            yield return Frames();
            Assert.That(GraphicsSettings.currentRenderPipeline,
                Is.InstanceOf<UnityEngine.Rendering.Universal.UniversalRenderPipelineAsset>());
            AssertColor(Pixel(), Color.green);
        }
    }
}
