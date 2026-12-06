using System.Collections;
using NUnit.Framework;
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.TestTools;
using S = CSharpLearn.CustomSRP.PostProcessing;

namespace UnityVerify
{
    public sealed class CustomSRP11Tests : CustomSRPRenderingFixture
    {
        S.PostFXSettings settings;
        protected override RenderPipelineAsset CreatePipeline() => ScriptableObject.CreateInstance<S.CustomRenderPipelineAsset>();
        protected override string ShaderName => "Custom SRP/11 Unlit";

        [SetUp]
        public void ConfigureBloom()
        {
            settings = Track(ScriptableObject.CreateInstance<S.PostFXSettings>());
            settings.Shader = Shader.Find("Hidden/Custom SRP/11 Post FX");
            Assert.That(settings.Shader, Is.Not.Null);
            var bloom = settings.Bloom;
            bloom.MaxIterations = 4;
            bloom.DownscaleLimit = 2;
            bloom.Threshold = 0.3f;
            bloom.ThresholdKnee = 0f;
            bloom.Intensity = 1f;
            settings.Bloom = bloom;
            ((S.CustomRenderPipelineAsset)Pipeline).PostFX = settings;
        }

        [Test]
        public void CustomSRP11_しきい値と膝の四つの値を線形の明るさで渡す()
        {
            var bloom = settings.Bloom;
            bloom.Threshold = 0.5f;
            bloom.ThresholdKnee = 0.5f;
            Vector4 threshold = S.PostFXSettings.GetThresholdVector(bloom);
            float linear = Mathf.GammaToLinearSpace(0.5f);
            float knee = linear * 0.5f;
            Assert.That(threshold.x, Is.EqualTo(linear).Within(0.000001f));
            Assert.That(threshold.y, Is.EqualTo(knee - linear).Within(0.000001f));
            Assert.That(threshold.z, Is.EqualTo(2f * knee).Within(0.000001f));
            Assert.That(threshold.w, Is.EqualTo(0.25f / (knee + 0.00001f)).Within(0.0001f));
        }

        [UnityTest]
        public IEnumerator CustomSRP11_強さ零なら元の画素の色を保つ()
        {
            SetIntensity(0f);
            Quad(new Color(0.2f, 0.4f, 0.6f));
            yield return Frames();
            AssertColor(Pixel(), new Color(0.2f, 0.4f, 0.6f), 0.015f);
        }

        [UnityTest]
        public IEnumerator CustomSRP11_明るい小さな面の外へ光が広がる()
        {
            SmallBrightQuad();
            SetIntensity(0f);
            yield return Frames();
            AssertColor(Pixel(40, 32), Color.black, 0.01f);
            SetIntensity(1f);
            yield return Frames();
            Assert.That(Pixel(40, 32).r, Is.GreaterThan(0.015f));
        }

        [UnityTest]
        public IEnumerator CustomSRP11_しきい値より暗い面からは光が広がらない()
        {
            SmallBrightQuad();
            yield return Frames();
            Assert.That(Pixel(40, 32).r, Is.GreaterThan(0.015f));
            var bloom = settings.Bloom;
            bloom.Threshold = 2f;
            settings.Bloom = bloom;
            yield return Frames();
            AssertColor(Pixel(40, 32), Color.black, 0.01f);
        }

        [UnityTest]
        public IEnumerator CustomSRP11_右半分のブルームは左半分の青い画素を変えない()
        {
            var background = Track(new GameObject("Viewport background camera")).AddComponent<Camera>();
            background.depth = -1f;
            background.cullingMask = 0;
            background.clearFlags = CameraClearFlags.SolidColor;
            background.backgroundColor = Color.blue;
            background.allowHDR = false;
            background.allowMSAA = false;
            background.targetTexture = Target;
            Camera.rect = new Rect(0.5f, 0f, 0.5f, 1f);
            SmallBrightQuad();
            SetIntensity(0f);
            yield return Frames();
            AssertColor(Pixel(16, 32), Color.blue, 0.01f);
            AssertColor(Pixel(54, 32), Color.black, 0.01f);
            SetIntensity(1f);
            yield return Frames();
            AssertColor(Pixel(16, 32), Color.blue, 0.01f);
            Color halo = Pixel(54, 32);
            Assert.That(halo.r, Is.GreaterThan(0.015f));
            Assert.That(halo.b, Is.EqualTo(halo.r).Within(0.015f), "左の青が右の光へ混ざらない");
        }

        [UnityTest]
        public IEnumerator CustomSRP11_ブルーム描画後にURPの緑の面を描ける()
        {
            SmallBrightQuad();
            yield return Frames();
            Assert.That(Pixel(40, 32).r, Is.GreaterThan(0.015f));
            RestorePipeline();
            Quad(Color.green, -2f, Material(Color.green, "Universal Render Pipeline/Unlit"));
            yield return Frames();
            Assert.That(GraphicsSettings.currentRenderPipeline,
                Is.InstanceOf<UnityEngine.Rendering.Universal.UniversalRenderPipelineAsset>());
            AssertColor(Pixel(), Color.green);
        }

        void SetIntensity(float intensity)
        {
            var bloom = settings.Bloom;
            bloom.Intensity = intensity;
            settings.Bloom = bloom;
        }

        void SmallBrightQuad()
        {
            MeshRenderer receiver = Quad(Color.white);
            receiver.transform.localScale = Vector3.one * 0.5f;
        }
    }
}
