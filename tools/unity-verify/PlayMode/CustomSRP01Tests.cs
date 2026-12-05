using System.Collections;
using NUnit.Framework;
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.TestTools;
using S = CSharpLearn.CustomSRP.CustomRenderPipeline;

namespace UnityVerify
{
    public sealed class CustomSRP01Tests : CustomSRPRenderingFixture
    {
        protected override RenderPipelineAsset CreatePipeline() => ScriptableObject.CreateInstance<S.CustomRenderPipelineAsset>();
        protected override string ShaderName => "Custom SRP/01 Unlit";

        [UnityTest]
        public IEnumerator CustomSRP01_二台目のカメラはDepthとNothingで消す対象を変える()
        {
            Color background = new Color(0.2f, 0.4f, 0.6f);
            Camera.backgroundColor = background;
            Color expectedBackground = QualitySettings.activeColorSpace == ColorSpace.Linear
                ? new Color(0.0331048f, 0.1328683f, 0.3185468f) : background;
            Camera.depth = 0f;
            Quad(Color.red, -1f);
            MeshRenderer behind = Quad(Color.green, 1f);
            behind.gameObject.layer = 29;
            behind.transform.localScale = Vector3.one;
            var overlay = Track(new GameObject("Second pixel camera")).AddComponent<Camera>();
            overlay.CopyFrom(Camera);
            overlay.transform.SetPositionAndRotation(Camera.transform.position, Camera.transform.rotation);
            overlay.depth = 1f;
            overlay.cullingMask = 1 << 29;
            overlay.backgroundColor = Color.yellow;
            overlay.clearFlags = CameraClearFlags.Nothing;
            yield return Frames();
            AssertColor(Pixel(), Color.red);
            AssertColor(Pixel(2, 2), expectedBackground);
            overlay.clearFlags = CameraClearFlags.Depth;
            yield return Frames();
            AssertColor(Pixel(), Color.green);
            AssertColor(Pixel(2, 2), expectedBackground);
        }

        [UnityTest]
        public IEnumerator CustomSRP01_カメラの対象レイヤーから外れた物は描かない()
        {
            MeshRenderer renderer = Quad(Color.red);
            renderer.transform.position = new Vector3(0f, 0.8f, 0f);
            renderer.transform.localScale = Vector3.one;
            yield return Frames();
            AssertColor(Pixel(32, 44), Color.red);
            AssertColor(Pixel(32, 20), Color.black);
            renderer.gameObject.layer = 29;
            yield return Frames();
            AssertColor(Pixel(32, 44), Color.black);
        }

        [UnityTest]
        public IEnumerator CustomSRP01_不透明な面は作成順によらず手前が隠す()
        {
            Quad(Color.red, -1f);
            Quad(Color.green, 1f);
            yield return Frames();
            AssertColor(Pixel(), Color.red);
        }

        [UnityTest]
        public IEnumerator CustomSRP01_空の後に半透明を奥から手前へ重ねる()
        {
            BlueSkybox();
            Material near = Material(new Color(1f, 0f, 0f, 0.5f));
            Material far = Material(new Color(0f, 1f, 0f, 0.5f));
            Transparent(near);
            Transparent(far);
            Quad(Color.white, -1f, near);
            Quad(Color.white, 0f, far);
            yield return Frames();
            AssertColor(Pixel(), new Color(0.5f, 0.25f, 0.25f));
        }

        [UnityTest]
        public IEnumerator CustomSRP01_非対応シェーダーはエラー色で見つけられる()
        {
            Quad(Color.white, 0f, Material(Color.white, "Standard"));
            yield return Frames();
            AssertColor(Pixel(), Color.magenta);
        }

        [UnityTest]
        public IEnumerator CustomSRP01_元のURPへ戻した後も物を描ける()
        {
            Quad(Color.red);
            yield return Frames();
            AssertColor(Pixel(), Color.red);
            RestorePipeline();
            var material = Material(Color.green, "Universal Render Pipeline/Unlit");
            Quad(Color.green, -1f, material);
            yield return Frames();
            Assert.That(GraphicsSettings.currentRenderPipeline, Is.InstanceOf<UnityEngine.Rendering.Universal.UniversalRenderPipelineAsset>());
            AssertColor(Pixel(), Color.green);
        }
    }
}
