using System.Collections;
using NUnit.Framework;
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.TestTools;
using S = CSharpLearn.CustomSRP.Hdr;

namespace UnityVerify
{
    public sealed class CustomSRP12Tests : CustomSRPRenderingFixture
    {
        S.PostFXSettings post;
        protected override RenderPipelineAsset CreatePipeline() => ScriptableObject.CreateInstance<S.CustomRenderPipelineAsset>();
        protected override string ShaderName => "Custom SRP/12 Unlit";

        [SetUp]
        public void ConfigurePost()
        {
            var pipeline = (S.CustomRenderPipelineAsset)Pipeline;
            pipeline.AllowHDR = true;
            Camera.allowHDR = true;
            post = Track(ScriptableObject.CreateInstance<S.PostFXSettings>());
            post.Shader = Shader.Find("Hidden/Custom SRP/12 Post FX");
            Assert.That(post.Shader, Is.Not.Null);
            var bloom = post.Bloom;
            bloom.Intensity = 0f;
            bloom.Threshold = 1f;
            bloom.ThresholdKnee = 0f;
            bloom.MaxIterations = 3;
            bloom.DownscaleLimit = 2;
            post.Bloom = bloom;
            post.ToneMapping = S.PostFXSettings.ToneMappingMode.Reinhard;
            pipeline.PostFX = post;
        }

        [UnityTest]
        public IEnumerator CustomSRP12_パイプラインとカメラの両方で許したときだけ白の一を超えて記録する()
        {
            Quad(new Color(4f, 2f, 0.5f));
            yield return Frames();
            AssertColor(Pixel(), new Color(0.8f, 2f / 3f, 1f / 3f), 0.018f);

            Camera.allowHDR = false;
            yield return Frames();
            AssertColor(Pixel(), new Color(0.5f, 0.5f, 1f / 3f), 0.018f);

            Camera.allowHDR = true;
            ((S.CustomRenderPipelineAsset)Pipeline).AllowHDR = false;
            yield return Frames();
            AssertColor(Pixel(), new Color(0.5f, 0.5f, 1f / 3f), 0.018f);
        }

        [UnityTest]
        public IEnumerator CustomSRP12_圧縮なしとReinhardでは明るい画素の差が変わる()
        {
            Quad(new Color(4f, 1f, 0.5f));
            yield return Frames();
            AssertColor(Pixel(), new Color(0.8f, 0.5f, 1f / 3f), 0.018f);

            post.ToneMapping = S.PostFXSettings.ToneMappingMode.None;
            yield return Frames();
            AssertColor(Pixel(), new Color(1f, 1f, 0.5f), 0.018f);
        }

        [UnityTest]
        public IEnumerator CustomSRP12_足し算は均一な面の中心を散らす方式より明るくする()
        {
            Quad(new Color(2f, 2f, 2f)).transform.localScale = Vector3.one * 10f;
            var bloom = post.Bloom;
            bloom.Intensity = 0.8f;
            bloom.Scatter = 0.7f;
            bloom.Mode = S.PostFXSettings.BloomMode.Scattering;
            post.Bloom = bloom;
            yield return Frames();
            AssertColor(Pixel(), Color.white * (2f / 3f), 0.018f);

            bloom.Mode = S.PostFXSettings.BloomMode.Additive;
            post.Bloom = bloom;
            yield return Frames();
            Assert.That(Pixel().r, Is.GreaterThan(0.73f));
        }

        [UnityTest]
        public IEnumerator CustomSRP12_飛び抜けて明るい点の周りの光を弱める()
        {
            var dot = Quad(new Color(48f, 48f, 48f));
            dot.transform.localScale = Vector3.one * 0.2f;
            var bloom = post.Bloom;
            bloom.Intensity = 1f;
            bloom.Mode = S.PostFXSettings.BloomMode.Additive;
            bloom.FadeFireflies = false;
            post.Bloom = bloom;
            yield return Frames();
            float plainHalo = Pixel(37, 32).r;
            Assert.That(plainHalo, Is.GreaterThan(0.08f));

            bloom.FadeFireflies = true;
            post.Bloom = bloom;
            yield return Frames();
            Assert.That(Pixel(37, 32).r, Is.LessThan(plainHalo * 0.75f));
        }

        [UnityTest]
        public IEnumerator CustomSRP12_HDRの設定が違うカメラでも手前の描画範囲の外を保つ()
        {
            post.ToneMapping = S.PostFXSettings.ToneMappingMode.None;
            var background = Track(new GameObject("HDR background camera")).AddComponent<Camera>();
            background.depth = -1f;
            background.targetTexture = Target;
            background.cullingMask = 0;
            background.clearFlags = CameraClearFlags.SolidColor;
            background.backgroundColor = Color.blue;
            background.allowHDR = true;
            background.allowMSAA = false;
            Camera.allowHDR = false;
            Camera.rect = new Rect(0.5f, 0f, 0.5f, 1f);
            Quad(Color.red).transform.localScale = Vector3.one * 10f;
            yield return Frames();
            AssertColor(Pixel(16, 32), Color.blue);
            AssertColor(Pixel(48, 32), Color.red);

            background.allowHDR = false;
            Camera.allowHDR = true;
            yield return Frames();
            AssertColor(Pixel(16, 32), Color.blue);
            AssertColor(Pixel(48, 32), Color.red);
        }

        [UnityTest]
        public IEnumerator CustomSRP12_HDRを描いた後にURPの緑の面を描ける()
        {
            Quad(new Color(4f, 2f, 0.5f));
            yield return Frames();
            AssertColor(Pixel(), new Color(0.8f, 2f / 3f, 1f / 3f), 0.018f);
            RestorePipeline();
            Quad(Color.green, -2f, Material(Color.green, "Universal Render Pipeline/Unlit"));
            yield return Frames();
            Assert.That(GraphicsSettings.currentRenderPipeline,
                Is.InstanceOf<UnityEngine.Rendering.Universal.UniversalRenderPipelineAsset>());
            AssertColor(Pixel(), Color.green);
        }
    }
}
