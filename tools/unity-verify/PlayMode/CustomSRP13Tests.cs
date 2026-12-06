using System.Collections;
using NUnit.Framework;
using UnityEditor;
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.TestTools;
using S = CSharpLearn.CustomSRP.ColorGrading;

namespace UnityVerify
{
    public sealed class CustomSRP13Tests : CustomSRPRenderingFixture
    {
        S.PostFXSettings post;
        protected override RenderPipelineAsset CreatePipeline() => ScriptableObject.CreateInstance<S.CustomRenderPipelineAsset>();
        protected override string ShaderName => "Custom SRP/13 Unlit";

        [SetUp]
        public void ConfigureLut()
        {
            const string folder = "Assets/CustomSRP/13-color-grading/Runtime/";
            var asset = AssetDatabase.LoadAssetAtPath<S.CustomRenderPipelineAsset>(folder + "CustomRenderPipeline.asset");
            Assert.That(asset, Is.Not.Null);
            Assert.That(asset.PostFX, Is.Not.Null);
            post = Track(Object.Instantiate(asset.PostFX));
            Assert.That(post.ColorLUTComputeShader, Is.Not.Null);
            Assert.That(post.Shader, Is.Not.Null);
            post.ToneMapping = S.PostFXSettings.ToneMappingMode.None;
            var bloom = post.Bloom;
            bloom.Intensity = 0f;
            post.Bloom = bloom;
            var pipeline = (S.CustomRenderPipelineAsset)Pipeline;
            pipeline.AllowHDR = true;
            pipeline.PostFX = post;
        }

        [UnityTest]
        public IEnumerator CustomSRP13_表の格子点の間でも標準設定は元の色を保つ()
        {
            var color = new Color(0.23f, 0.46f, 0.71f);
            Quad(color);
            yield return Frames();
            AssertColor(Pixel(), color, 0.016f);
        }

        [UnityTest]
        public IEnumerator CustomSRP13_露出を一段上げると線形の色が二倍になる()
        {
            Quad(new Color(0.13f, 0.23f, 0.37f));
            var grade = post.ColorAdjustments;
            grade.PostExposure = 1f;
            post.ColorAdjustments = grade;
            yield return Frames();
            AssertColor(Pixel(), new Color(0.26f, 0.46f, 0.74f), 0.018f);
        }

        [UnityTest]
        public IEnumerator CustomSRP13_混色の赤の行は緑の半分を赤へ足す()
        {
            Quad(new Color(0.2f, 0.4f, 0.8f));
            var mixer = post.ChannelMixer;
            mixer.Red = new Vector3(1f, 0.5f, 0f);
            post.ChannelMixer = mixer;
            yield return Frames();
            AssertColor(Pixel(), new Color(0.4f, 0.4f, 0.8f), 0.018f);
        }

        [UnityTest]
        public IEnumerator CustomSRP13_暗部にかけた色は明部にかからない()
        {
            var dark = new Color(0.1f, 0.1f, 0.1f);
            var bright = new Color(0.8f, 0.8f, 0.8f);
            var left = Quad(dark);
            left.transform.localScale = Vector3.one * 1.3f;
            left.transform.position += Vector3.left;
            var right = Quad(bright);
            right.transform.localScale = Vector3.one * 1.3f;
            right.transform.position += Vector3.right;
            var regions = post.ShadowsMidtonesHighlights;
            regions.Shadows = new Color(1f, 0.5f, 0.5f);
            regions.ShadowsStart = 0.2f;
            regions.ShadowsEnd = 0.35f;
            post.ShadowsMidtonesHighlights = regions;
            yield return Frames();
            Color shadow = Pixel(16, 32);
            Assert.That(shadow.r, Is.EqualTo(dark.r).Within(0.016f));
            Assert.That(shadow.g, Is.LessThan(shadow.r * 0.65f));
            AssertColor(Pixel(48, 32), bright, 0.016f);
        }

        [UnityTest]
        public IEnumerator CustomSRP13_HDR用の表が一を超える値をReinhardで圧縮する()
        {
            Camera.allowHDR = true;
            post.ToneMapping = S.PostFXSettings.ToneMappingMode.Reinhard;
            Quad(new Color(4f, 2f, 0.5f));
            yield return Frames();
            AssertColor(Pixel(), new Color(0.8f, 2f / 3f, 1f / 3f), 0.024f);
        }

        [UnityTest]
        public IEnumerator CustomSRP13_色の表を適用した後にURPの緑の面を描ける()
        {
            Quad(new Color(0.25f, 0.5f, 0.75f));
            var mixer = post.ChannelMixer;
            mixer.Red = Vector3.forward;
            mixer.Blue = Vector3.right;
            post.ChannelMixer = mixer;
            yield return Frames();
            AssertColor(Pixel(), new Color(0.75f, 0.5f, 0.25f), 0.018f);

            RestorePipeline();
            Quad(Color.green, -2f, Material(Color.green, "Universal Render Pipeline/Unlit"));
            yield return Frames();
            Assert.That(GraphicsSettings.currentRenderPipeline,
                Is.InstanceOf<UnityEngine.Rendering.Universal.UniversalRenderPipelineAsset>());
            AssertColor(Pixel(), Color.green);
        }
    }
}
