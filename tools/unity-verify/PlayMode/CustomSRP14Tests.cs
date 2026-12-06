using System.Collections;
using NUnit.Framework;
using UnityEditor;
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.TestTools;
using S = CSharpLearn.CustomSRP.MultipleCameras;

namespace UnityVerify
{
    public sealed class CustomSRP14Tests : CustomSRPRenderingFixture
    {
        SphericalHarmonicsL2 previousAmbient;
        AmbientMode previousAmbientMode;
        Color previousAmbientLight;
        float previousAmbientIntensity;
        DefaultReflectionMode previousReflectionMode;
        Texture previousReflection;
        protected override RenderPipelineAsset CreatePipeline() => ScriptableObject.CreateInstance<S.CustomRenderPipelineAsset>();
        protected override string ShaderName => "Custom SRP/14 Unlit";

        [SetUp]
        public void IsolateIndirectLight()
        {
            previousAmbient = RenderSettings.ambientProbe;
            previousAmbientMode = RenderSettings.ambientMode;
            previousAmbientLight = RenderSettings.ambientLight;
            previousAmbientIntensity = RenderSettings.ambientIntensity;
            previousReflectionMode = RenderSettings.defaultReflectionMode;
            previousReflection = RenderSettings.customReflectionTexture;
            RenderSettings.ambientMode = AmbientMode.Flat;
            RenderSettings.ambientLight = Color.black;
            RenderSettings.ambientIntensity = 0f;
            RenderSettings.ambientProbe = new SphericalHarmonicsL2();
            var black = Track(new Cubemap(2, TextureFormat.RGBAHalf, false));
            for (int face = 0; face < 6; face++)
                black.SetPixels(new[] { Color.black, Color.black, Color.black, Color.black }, (CubemapFace)face);
            black.Apply();
            RenderSettings.defaultReflectionMode = DefaultReflectionMode.Custom;
            RenderSettings.customReflectionTexture = black;
        }

        [TearDown]
        public void RestoreIndirectLight()
        {
            RenderSettings.ambientMode = previousAmbientMode;
            RenderSettings.ambientLight = previousAmbientLight;
            RenderSettings.ambientIntensity = previousAmbientIntensity;
            RenderSettings.ambientProbe = previousAmbient;
            RenderSettings.defaultReflectionMode = previousReflectionMode;
            RenderSettings.customReflectionTexture = previousReflection;
        }

        Camera SecondCamera(Rect viewport)
        {
            var camera = Track(new GameObject("Second pixel camera")).AddComponent<Camera>();
            camera.CopyFrom(Camera);
            camera.transform.SetPositionAndRotation(Camera.transform.position, Camera.transform.rotation);
            camera.depth = Camera.depth + 1f;
            camera.rect = viewport;
            return camera;
        }

        S.PostFXSettings PostFX()
        {
            const string path = "Assets/CustomSRP/14-multiple-cameras/Runtime/CustomRenderPipeline.asset";
            var source = AssetDatabase.LoadAssetAtPath<S.CustomRenderPipelineAsset>(path);
            Assert.That(source, Is.Not.Null);
            var post = Track(Object.Instantiate(source.PostFX));
            post.ToneMapping = S.PostFXSettings.ToneMappingMode.None;
            var bloom = post.Bloom;
            bloom.Intensity = 0f;
            post.Bloom = bloom;
            return post;
        }

        [UnityTest]
        public IEnumerator CustomSRP14_左右のカメラは自分の長方形だけを消す()
        {
            Camera.rect = new Rect(0f, 0f, 0.5f, 1f);
            Camera.backgroundColor = Color.red;
            var second = SecondCamera(new Rect(0.5f, 0f, 0.5f, 1f));
            second.backgroundColor = Color.blue;
            yield return Frames();
            AssertColor(Pixel(16, 32), Color.red);
            AssertColor(Pixel(48, 32), Color.blue);
        }

        [UnityTest]
        public IEnumerator CustomSRP14_半透明カメラを前のカメラへ重ねる()
        {
            Camera.backgroundColor = Color.blue;
            Camera.cullingMask = 0;
            var second = SecondCamera(new Rect(0f, 0f, 1f, 1f));
            second.cullingMask = 1 << 30;
            second.backgroundColor = Color.clear;
            var options = second.gameObject.AddComponent<S.CustomRenderPipelineCamera>().Settings;
            options.FinalBlend = new S.CameraSettings.FinalBlendMode {
                Source = BlendMode.One, Destination = BlendMode.OneMinusSrcAlpha
            };
            Material red = Material(new Color(1f, 0f, 0f, 0.5f));
            Transparent(red);
            red.SetFloat("_SrcBlend", (float)BlendMode.One);
            red.EnableKeyword("_PREMULTIPLY_ALPHA");
            Quad(Color.white, material: red);
            yield return Frames();
            AssertColor(Pixel(), new Color(0.5f, 0f, 0.5f));

            var pipeline = (S.CustomRenderPipelineAsset)Pipeline;
            pipeline.AllowHDR = true;
            pipeline.PostFX = PostFX();
            Camera.allowHDR = true;
            second.allowHDR = false;
            second.clearFlags = CameraClearFlags.Depth;
            options.OverridePostFX = true;
            options.PostFX = null;
            yield return Frames();
            AssertColor(Pixel(), new Color(.5f, 0f, .5f));
        }

        [UnityTest]
        public IEnumerator CustomSRP14_色補正の上書きはそのカメラの範囲だけに届く()
        {
            Quad(new Color(0.2f, 0.1f, 0.05f));
            Camera.rect = new Rect(0f, 0f, 0.5f, 1f);
            var second = SecondCamera(new Rect(0.5f, 0f, 0.5f, 1f));
            var post = PostFX();
            var adjustment = post.ColorAdjustments;
            adjustment.PostExposure = 1f;
            post.ColorAdjustments = adjustment;
            var options = second.gameObject.AddComponent<S.CustomRenderPipelineCamera>().Settings;
            options.OverridePostFX = true;
            options.PostFX = post;
            ((S.CustomRenderPipelineAsset)Pipeline).AllowHDR = true;
            second.allowHDR = true;
            yield return Frames();
            AssertColor(Pixel(16, 32), new Color(0.2f, 0.1f, 0.05f));
            AssertColor(Pixel(48, 32), new Color(0.4f, 0.2f, 0.1f), 0.02f);

            // Render the HDR/post-FX view first, then the LDR view into the other half.
            Camera.depth = second.depth + 1f;
            yield return Frames();
            AssertColor(Pixel(16, 32), new Color(.2f, .1f, .05f));
            AssertColor(Pixel(48, 32), new Color(.4f, .2f, .1f), .02f);
        }

        [UnityTest]
        public IEnumerator CustomSRP14_描画用の札が合わない面をカメラから外す()
        {
            var red = Quad(Color.red);
            red.renderingLayerMask = 1u;
            var blue = Quad(Color.blue, -1f);
            blue.renderingLayerMask = 2u;
            var options = Camera.gameObject.AddComponent<S.CustomRenderPipelineCamera>().Settings;
            options.RenderingLayerMask = 1u;
            yield return Frames();
            AssertColor(Pixel(), Color.red);
            options.RenderingLayerMask = 2u;
            yield return Frames();
            AssertColor(Pixel(), Color.blue);

            red.enabled = false;
            blue.sharedMaterial = Material(new Color(.4f, .2f, .1f), "Custom SRP/14 Lit");
            blue.lightProbeUsage = LightProbeUsage.Off;
            blue.reflectionProbeUsage = ReflectionProbeUsage.Off;
            Light light = Directional(Color.white, Vector3.back);
            light.renderingLayerMask = 1;
            yield return Frames();
            AssertColor(Pixel(), Color.black, .015f);
            light.renderingLayerMask = 2;
            yield return Frames();
            AssertColor(Pixel(), new Color(.3906665f, .1986665f, .1026665f));

            // The object shares both labels. Only the optional camera light mask removes this light.
            blue.renderingLayerMask = 3u;
            options.RenderingLayerMask = 1u;
            options.MaskLights = false;
            yield return Frames();
            AssertColor(Pixel(), new Color(.3906665f, .1986665f, .1026665f));
            options.MaskLights = true;
            yield return Frames();
            AssertColor(Pixel(), Color.black, .015f);

            blue.renderingLayerMask = 1u << 31;
            light.renderingLayerMask = unchecked((int)(1u << 31));
            options.RenderingLayerMask = 1u << 31;
            yield return Frames();
            AssertColor(Pixel(), new Color(.3906665f, .1986665f, .1026665f));
            light.renderingLayerMask = 1;
            yield return Frames();
            AssertColor(Pixel(), Color.black, .015f);
        }

        [UnityTest]
        public IEnumerator CustomSRP14_別の描画先へ出したカメラは元の描画先を変えない()
        {
            Camera.backgroundColor = Color.green;
            var second = SecondCamera(new Rect(0f, 0f, 1f, 1f));
            var otherTarget = Track(new RenderTexture(Size, Size, 24, RenderTextureFormat.ARGB32,
                RenderTextureReadWrite.Linear));
            otherTarget.Create();
            second.targetTexture = otherTarget;
            second.backgroundColor = Color.red;
            yield return Frames();
            AssertColor(Pixel(), Color.green);
            RenderTexture original = Target;
            try
            {
                Target = otherTarget;
                AssertColor(Pixel(), Color.red);
            }
            finally { Target = original; }
        }

        [UnityTest]
        public IEnumerator CustomSRP14_複数カメラの後に元のURPで描ける()
        {
            Camera.backgroundColor = Color.red;
            var second = SecondCamera(new Rect(0.5f, 0f, 0.5f, 1f));
            second.backgroundColor = Color.blue;
            yield return Frames();
            AssertColor(Pixel(48, 32), Color.blue);
            second.enabled = false;
            RestorePipeline();
            Quad(Color.green, material: Material(Color.green, "Universal Render Pipeline/Unlit"));
            yield return Frames();
            Assert.That(GraphicsSettings.currentRenderPipeline,
                Is.InstanceOf<UnityEngine.Rendering.Universal.UniversalRenderPipelineAsset>());
            AssertColor(Pixel(), Color.green);
        }
    }
}
