using System.Collections;
using NUnit.Framework;
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.TestTools;
using S = CSharpLearn.CustomSRP.PointAndSpotShadows;

namespace UnityVerify
{
    public sealed class CustomSRP10Tests : CustomSRPRenderingFixture
    {
        SphericalHarmonicsL2 previousAmbient;
        AmbientMode previousAmbientMode;
        Color previousAmbientLight;
        float previousAmbientIntensity;
        DefaultReflectionMode previousReflectionMode;
        Texture previousReflection;
        protected override RenderPipelineAsset CreatePipeline() => ScriptableObject.CreateInstance<S.CustomRenderPipelineAsset>();
        protected override string ShaderName => "Custom SRP/10 Lit";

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
        public IEnumerator CustomSRP10_スポットライトを遮る箱が受ける面を暗くする()
        {
            ShadowScene(LightType.Spot, out MeshRenderer caster, out _);
            yield return Frames();
            float shadow = Pixel().r;
            Assert.That(shadow, Is.LessThan(0.035f));
            caster.shadowCastingMode = ShadowCastingMode.Off;
            yield return Frames();
            Assert.That(Pixel().r, Is.GreaterThan(shadow + 0.1f));
        }

        [UnityTest]
        public IEnumerator CustomSRP10_点光源の横向きの面にも箱の影が映る()
        {
            ShadowScene(LightType.Point, out MeshRenderer caster, out _);
            yield return Frames();
            float shadow = Pixel().r;
            Assert.That(shadow, Is.LessThan(0.035f));
            caster.shadowCastingMode = ShadowCastingMode.Off;
            yield return Frames();
            Assert.That(Pixel().r, Is.GreaterThan(shadow + 0.1f));
        }

        [UnityTest]
        public IEnumerator CustomSRP10_影の強さが半分なら遮られた直接光が半分残る()
        {
            ShadowScene(LightType.Spot, out _, out Light light);
            light.shadowStrength = 0f;
            yield return Frames();
            float lit = Pixel().r;
            Assert.That(lit, Is.GreaterThan(0.1f));
            light.shadowStrength = 0.5f;
            yield return Frames();
            Assert.That(Pixel().r, Is.EqualTo(lit * 0.5f).Within(0.025f));
        }

        [UnityTest]
        public IEnumerator CustomSRP10_方向ライトが先にあってもスポットの影の番号を取り違えない()
        {
            Directional(Color.blue, Vector3.back);
            ShadowScene(LightType.Spot, out MeshRenderer caster, out _);
            yield return Frames();
            Assert.That(Pixel().r, Is.LessThan(0.035f));
            caster.shadowCastingMode = ShadowCastingMode.Off;
            yield return Frames();
            Assert.That(Pixel().r, Is.GreaterThan(0.1f));
        }

        [UnityTest]
        public IEnumerator CustomSRP10_最大距離の外では局所ライトの直接光が戻る()
        {
            ShadowScene(LightType.Point, out _, out _);
            yield return Frames();
            Assert.That(Pixel().r, Is.LessThan(0.035f));
            ((S.CustomRenderPipelineAsset)Pipeline).Shadows.MaxDistance = 4f;
            yield return Frames();
            Assert.That(Pixel().r, Is.GreaterThan(0.1f));
        }

        [UnityTest]
        public IEnumerator CustomSRP10_局所ライトの影の描画後にURPの緑の面を描ける()
        {
            ShadowScene(LightType.Spot, out _, out _);
            yield return Frames();
            Assert.That(Pixel().r, Is.LessThan(0.035f));
            RestorePipeline();
            Quad(Color.green, -2f, Material(Color.green, "Universal Render Pipeline/Unlit"));
            yield return Frames();
            Assert.That(GraphicsSettings.currentRenderPipeline,
                Is.InstanceOf<UnityEngine.Rendering.Universal.UniversalRenderPipelineAsset>());
            AssertColor(Pixel(), Color.green);
        }

        void ShadowScene(LightType type, out MeshRenderer caster, out Light light)
        {
            MeshRenderer receiver = Quad(Color.white);
            receiver.shadowCastingMode = ShadowCastingMode.Off;
            receiver.receiveShadows = true;
            receiver.lightProbeUsage = LightProbeUsage.CustomProvided;
            receiver.reflectionProbeUsage = ReflectionProbeUsage.Off;
            var properties = new MaterialPropertyBlock();
            properties.CopySHCoefficientArraysFrom(new[] { new SphericalHarmonicsL2() });
            receiver.SetPropertyBlock(properties);
            var instance = Track(GameObject.CreatePrimitive(PrimitiveType.Cube));
            instance.name = "Local shadow caster offset from camera ray";
            instance.layer = 30;
            instance.transform.position = new Vector3(-1f, 0f, -0.5f);
            instance.transform.localScale = Vector3.one * 0.45f;
            caster = instance.GetComponent<MeshRenderer>();
            caster.sharedMaterial = Material(Color.white);
            light = Track(new GameObject("Local shadow test light")).AddComponent<Light>();
            light.type = type;
            light.color = Color.red;
            light.intensity = 4f;
            light.range = 8f;
            light.spotAngle = 80f;
            light.innerSpotAngle = 50f;
            light.transform.position = new Vector3(-2f, 0f, -1f);
            light.transform.LookAt(Vector3.zero);
            light.cullingMask = 1 << 30;
            light.shadows = LightShadows.Hard;
            light.shadowStrength = 1f;
            light.shadowBias = 0f;
            light.shadowNormalBias = 0f;
        }
    }
}
