using System.Collections;
using NUnit.Framework;
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.TestTools;
using S = CSharpLearn.CustomSRP.PointAndSpotLights;

namespace UnityVerify
{
    public sealed class CustomSRP09Tests : CustomSRPRenderingFixture
    {
        SphericalHarmonicsL2 previousAmbient;
        AmbientMode previousAmbientMode;
        Color previousAmbientLight;
        float previousAmbientIntensity;
        DefaultReflectionMode previousReflectionMode;
        Texture previousReflection;
        protected override RenderPipelineAsset CreatePipeline() => ScriptableObject.CreateInstance<S.CustomRenderPipelineAsset>();
        protected override string ShaderName => "Custom SRP/09 Lit";

        [SetUp]
        public void SaveAmbient()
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
        public void RestoreAmbient()
        {
            RenderSettings.ambientMode = previousAmbientMode;
            RenderSettings.ambientLight = previousAmbientLight;
            RenderSettings.ambientIntensity = previousAmbientIntensity;
            RenderSettings.ambientProbe = previousAmbient;
            RenderSettings.defaultReflectionMode = previousReflectionMode;
            RenderSettings.customReflectionTexture = previousReflection;
        }

        [UnityTest]
        public IEnumerator CustomSRP09_距離二倍では距離減衰と範囲減衰を掛けて暗くなる()
        {
            Receiver();
            Light light = Local(LightType.Point, Color.red, 1f);
            yield return Frames();
            Assert.That(S.Lighting.DistanceAttenuation(1f, 4f), Is.EqualTo(0.9922027588f).Within(0.000001f));
            AssertColor(Pixel(), new Color(0.9591292f, 0f, 0f), 0.02f);
            light.transform.position = new Vector3(0f, 0f, -2f);
            yield return Frames();
            Assert.That(S.Lighting.DistanceAttenuation(2f, 4f), Is.EqualTo(0.2197265625f).Within(0.000001f));
            AssertColor(Pixel(), new Color(0.2124023f, 0f, 0f), 0.015f);
        }

        [UnityTest]
        public IEnumerator CustomSRP09_範囲の端では点光源の光が零になる()
        {
            Receiver();
            Light light = Local(LightType.Point, Color.red, 1f);
            light.transform.position = new Vector3(0f, 0f, -3f);
            yield return Frames();
            Assert.That(Pixel().r, Is.GreaterThan(0.035f));
            light.range = 2f;
            yield return Frames();
            AssertColor(Pixel(), Color.black, 0.01f);
        }

        [UnityTest]
        public IEnumerator CustomSRP09_スポットの内側と外側の間では角度から四分の一になる()
        {
            Receiver();
            Light light = Local(LightType.Spot, Color.red, 1f);
            yield return Frames();
            float full = Pixel().r;
            Assert.That(full, Is.EqualTo(0.9591292f).Within(0.02f));
            float middle = (Mathf.Cos(20f * Mathf.Deg2Rad) + Mathf.Cos(40f * Mathf.Deg2Rad)) * 0.5f;
            Assert.That(S.Lighting.SpotAttenuation(middle, 40f, 80f), Is.EqualTo(0.25f).Within(0.00001f));
            // An even-sized target samples a pixel half a pixel away from the optical axis.
            Vector3 sampledPosition = Camera.ViewportToWorldPoint(new Vector3(
                (Size / 2f + 0.5f) / Size, (Size / 2f + 0.5f) / Size, 5f));
            Quaternion towardPixel = Quaternion.LookRotation(sampledPosition - light.transform.position);
            light.transform.rotation = towardPixel * Quaternion.Euler(0f, Mathf.Acos(middle) * Mathf.Rad2Deg, 0f);
            yield return Frames();
            Assert.That(Pixel().r, Is.EqualTo(full * 0.25f).Within(0.035f));
            light.transform.rotation = Quaternion.Euler(0f, 50f, 0f);
            yield return Frames();
            AssertColor(Pixel(), Color.black, 0.01f);
        }

        [UnityTest]
        public IEnumerator CustomSRP09_点光源とスポットライトの色を足す()
        {
            Receiver();
            Local(LightType.Point, Color.red, 1f);
            Local(LightType.Spot, Color.green, 1f);
            yield return Frames();
            AssertColor(Pixel(), new Color(0.9591292f, 0.9591292f, 0f), 0.025f);
        }

        [UnityTest]
        public IEnumerator CustomSRP09_物ごとのライト番号でも離れたライトに番号を取り違えない()
        {
            Receiver();
            Directional(Color.blue, Vector3.back);
            for (int i = 0; i < 9; i++)
            {
                Light irrelevant = Local(LightType.Point, Color.green, 1f);
                irrelevant.transform.position = new Vector3(1.9f, 1.9f, -1f - i * 0.05f);
                irrelevant.range = 0.1f;
            }
            Local(LightType.Point, Color.red, 1f);
            var asset = (S.CustomRenderPipelineAsset)Pipeline;
            asset.UseLightsPerObject = false;
            yield return Frames();
            Color all = Pixel();
            AssertColor(all, new Color(0.9591292f, 0f, 0.9666665f), 0.02f);
            asset.UseLightsPerObject = true;
            yield return Frames();
            AssertColor(Pixel(), all, 0.015f);
        }

        [UnityTest]
        public IEnumerator CustomSRP09_局所ライトの描画後にURPの緑の面を描ける()
        {
            Receiver();
            Local(LightType.Point, Color.red, 1f);
            yield return Frames();
            AssertColor(Pixel(), new Color(0.9591292f, 0f, 0f), 0.02f);
            RestorePipeline();
            Quad(Color.green, -1f, Material(Color.green, "Universal Render Pipeline/Unlit"));
            yield return Frames();
            Assert.That(GraphicsSettings.currentRenderPipeline,
                Is.InstanceOf<UnityEngine.Rendering.Universal.UniversalRenderPipelineAsset>());
            AssertColor(Pixel(), Color.green);
        }

        void Receiver()
        {
            var renderer = Quad(Color.white);
            renderer.lightProbeUsage = LightProbeUsage.CustomProvided;
            renderer.reflectionProbeUsage = ReflectionProbeUsage.BlendProbesAndSkybox;
            var properties = new MaterialPropertyBlock();
            properties.CopySHCoefficientArraysFrom(new[] { new SphericalHarmonicsL2() });
            renderer.SetPropertyBlock(properties);
        }

        Light Local(LightType type, Color color, float intensity)
        {
            var light = Track(new GameObject("Pixel test local light")).AddComponent<Light>();
            light.type = type;
            light.color = color;
            light.intensity = intensity;
            light.range = 4f;
            light.spotAngle = 80f;
            light.innerSpotAngle = 40f;
            light.transform.position = new Vector3(0f, 0f, -1f);
            light.transform.rotation = Quaternion.identity;
            light.cullingMask = 1 << 30;
            light.shadows = LightShadows.None;
            return light;
        }
    }
}
