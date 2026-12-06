using System.Collections;
using NUnit.Framework;
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.TestTools;
using S = CSharpLearn.CustomSRP.RenderScale;

namespace UnityVerify
{
    public sealed class CustomSRP16Tests : CustomSRPRenderingFixture
    {
        S.CustomRenderPipelineAsset Settings => (S.CustomRenderPipelineAsset)Pipeline;
        protected override RenderPipelineAsset CreatePipeline() => ScriptableObject.CreateInstance<S.CustomRenderPipelineAsset>();
        protected override string ShaderName => "Custom SRP/16 Unlit";

        void DiagonalEdge()
        {
            var surface = Quad(Color.white);
            surface.transform.localScale = Vector3.one * 2.5f;
            surface.transform.rotation = Quaternion.Euler(0f, 0f, 23f);
        }

        static int IntermediatePixels(Color[] pixels)
        {
            int count = 0;
            foreach (Color pixel in pixels)
                if (pixel.r > .04f && pixel.r < .96f) count++;
            return count;
        }

        static int DifferentPixels(Color[] first, Color[] second)
        {
            int count = 0;
            for (int i = 0; i < first.Length; i++)
                if (Mathf.Abs(first[i].r - second[i].r) > .02f) count++;
            return count;
        }

        [UnityTest]
        public IEnumerator CustomSRP16_半分の幅で描いた斜めの輪郭を画面の大きさへ広げる()
        {
            DiagonalEdge();
            yield return Frames();
            int native = IntermediatePixels(Pixels());
            Settings.RenderScale = .5f;
            yield return Frames();
            Assert.That(IntermediatePixels(Pixels()), Is.GreaterThan(native + 40));
            AssertColor(Pixel(), Color.white);
        }

        [UnityTest]
        public IEnumerator CustomSRP16_カメラの倍率を一倍で上書きすると元の画素へ戻る()
        {
            DiagonalEdge();
            yield return Frames();
            Color[] native = Pixels();
            Settings.RenderScale = .5f;
            yield return Frames();
            Assert.That(DifferentPixels(native, Pixels()), Is.GreaterThan(40));
            var camera = Camera.gameObject.AddComponent<S.CustomRenderPipelineCamera>().Settings;
            camera.RenderScaleMode = S.CameraBufferSettings.RenderScaleMode.Override;
            camera.RenderScale = 1f;
            yield return Frames();
            Assert.That(DifferentPixels(native, Pixels()), Is.Zero);
        }

        [UnityTest]
        public IEnumerator CustomSRP16_半分の全体倍率へ半分のカメラ倍率を掛けると四分の一になる()
        {
            DiagonalEdge();
            Settings.RenderScale = .25f;
            yield return Frames();
            Color[] quarter = Pixels();
            Settings.RenderScale = .5f;
            var camera = Camera.gameObject.AddComponent<S.CustomRenderPipelineCamera>().Settings;
            camera.RenderScaleMode = S.CameraBufferSettings.RenderScaleMode.Multiply;
            camera.RenderScale = .5f;
            yield return Frames();
            Assert.That(DifferentPixels(quarter, Pixels()), Is.Zero);
            Assert.That(IntermediatePixels(Pixels()), Is.GreaterThan(80));
        }

        [UnityTest]
        public IEnumerator CustomSRP16_バイキュービックへ替えると拡大した輪郭の色が変わる()
        {
            DiagonalEdge();
            Settings.RenderScale = .5f;
            Settings.BicubicRescaling = S.CameraBufferSettings.BicubicRescalingMode.Off;
            yield return Frames();
            Color[] bilinear = Pixels();
            Settings.BicubicRescaling = S.CameraBufferSettings.BicubicRescalingMode.UpOnly;
            yield return Frames();
            Assert.That(DifferentPixels(bilinear, Pixels()), Is.GreaterThan(20));
            AssertColor(Pixel(), Color.white);
        }

        [UnityTest]
        public IEnumerator CustomSRP16_縮小して描く右カメラも左カメラの範囲を消さない()
        {
            Camera.rect = new Rect(0f, 0f, .5f, 1f);
            Camera.backgroundColor = Color.red;
            var second = Track(new GameObject("Scaled right camera")).AddComponent<Camera>();
            second.CopyFrom(Camera);
            second.transform.SetPositionAndRotation(Camera.transform.position, Camera.transform.rotation);
            second.depth = Camera.depth + 1f;
            second.rect = new Rect(.5f, 0f, .5f, 1f);
            second.backgroundColor = Color.blue;
            var camera = second.gameObject.AddComponent<S.CustomRenderPipelineCamera>().Settings;
            camera.RenderScaleMode = S.CameraBufferSettings.RenderScaleMode.Override;
            camera.RenderScale = .5f;
            yield return Frames();
            AssertColor(Pixel(16, 32), Color.red);
            AssertColor(Pixel(48, 32), Color.blue);
        }

        [UnityTest]
        public IEnumerator CustomSRP16_縮小描画の後に元のURPで描ける()
        {
            Settings.RenderScale = .5f;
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
