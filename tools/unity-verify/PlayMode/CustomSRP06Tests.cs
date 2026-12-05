using System.Collections;
using NUnit.Framework;
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.TestTools;
using S = CSharpLearn.CustomSRP.ShadowMasks;

namespace UnityVerify
{
    public sealed class CustomSRP06Tests : CustomSRPRenderingFixture
    {
        LightmapData[] previousLightmaps;
        LightmapsMode previousLightmapsMode;
        ShadowmaskMode previousShadowmask;
        SphericalHarmonicsL2 previousAmbient;
        protected override RenderPipelineAsset CreatePipeline() => ScriptableObject.CreateInstance<S.CustomRenderPipelineAsset>();
        protected override string ShaderName => "Custom SRP/06 Lit";

        [SetUp]
        public void SaveLighting()
        {
            previousLightmaps = LightmapSettings.lightmaps;
            previousLightmapsMode = LightmapSettings.lightmapsMode;
            previousShadowmask = QualitySettings.shadowmaskMode;
            previousAmbient = RenderSettings.ambientProbe;
            LightmapSettings.lightmaps = System.Array.Empty<LightmapData>();
            LightmapSettings.lightmapsMode = LightmapsMode.NonDirectional;
            QualitySettings.shadowmaskMode = ShadowmaskMode.DistanceShadowmask;
            RenderSettings.ambientProbe = new SphericalHarmonicsL2();
        }

        [TearDown]
        public void RestoreLighting()
        {
            LightmapSettings.lightmaps = previousLightmaps;
            LightmapSettings.lightmapsMode = previousLightmapsMode;
            QualitySettings.shadowmaskMode = previousShadowmask;
            RenderSettings.ambientProbe = previousAmbient;
        }

        [UnityTest]
        public IEnumerator CustomSRP06_遮る物がなくても保存した影を読む()
        {
            Receiver(new Color(0.25f, 1f, 1f, 1f));
            Light light = MixedLight(0);
            light.shadowStrength = 0f;
            yield return Frames();
            float lit = Pixel().r;
            Assert.That(lit, Is.GreaterThan(0.8f));
            light.shadowStrength = 1f;
            yield return Frames();
            Assert.That(Pixel().r, Is.EqualTo(lit * 0.25f).Within(0.025f));
        }

        [UnityTest]
        public IEnumerator CustomSRP06_ライトの順が変わっても各自のRGBA成分を読む()
        {
            Receiver(new Color(0.25f, 0.75f, 1f, 1f));
            Light red = MixedLight(0);
            red.color = Color.red;
            Light green = MixedLight(1);
            green.color = Color.green;
            yield return Frames();
            Color both = Pixel();
            Assert.That(both.r, Is.EqualTo(0.25f * 0.9667f).Within(0.035f));
            Assert.That(both.g, Is.EqualTo(0.75f * 0.9667f).Within(0.035f));
            red.enabled = false;
            yield return Frames();
            Assert.That(Pixel().r, Is.LessThan(0.02f));
            Assert.That(Pixel().g, Is.EqualTo(both.g).Within(0.02f));
        }

        [UnityTest]
        public IEnumerator CustomSRP06_動く物には遮られる割合をプローブから渡す()
        {
            MeshRenderer receiver = Quad(Color.white);
            receiver.shadowCastingMode = ShadowCastingMode.Off;
            receiver.lightProbeUsage = LightProbeUsage.CustomProvided;
            var properties = new MaterialPropertyBlock();
            properties.CopySHCoefficientArraysFrom(new[] { new SphericalHarmonicsL2() });
            properties.CopyProbeOcclusionArrayFrom(new[] { new Vector4(0.4f, 1f, 1f, 1f) });
            receiver.SetPropertyBlock(properties);
            MixedLight(0);
            yield return Frames();
            Assert.That(Pixel().r, Is.EqualTo(0.4f * 0.9667f).Within(0.035f));
        }

        [UnityTest]
        public IEnumerator CustomSRP06_距離で切り替える方法と常に使う方法が異なる()
        {
            Receiver(new Color(0.25f, 1f, 1f, 1f));
            MixedLight(0);
            // A distant caster reserves an atlas tile while leaving the center lit.
            var caster = Track(GameObject.CreatePrimitive(PrimitiveType.Cube));
            caster.layer = 30;
            caster.transform.position = new Vector3(1.3f, 0f, -0.8f);
            caster.transform.localScale = Vector3.one * 0.2f;
            caster.GetComponent<Renderer>().sharedMaterial = Material(Color.white);
            yield return Frames();
            float near = Pixel().r;
            Assert.That(near, Is.GreaterThan(0.8f));
            QualitySettings.shadowmaskMode = ShadowmaskMode.Shadowmask;
            yield return Frames();
            Assert.That(Pixel().r, Is.EqualTo(near * 0.25f).Within(0.035f));
        }

        [UnityTest]
        public IEnumerator CustomSRP06_最大距離を越えても保存した影は消えない()
        {
            Receiver(new Color(0.2f, 1f, 1f, 1f));
            Light light = MixedLight(0);
            light.shadowStrength = 0.5f;
            ((S.CustomRenderPipelineAsset)Pipeline).Shadows.MaxDistance = 1f;
            yield return Frames();
            Assert.That(Pixel().r, Is.EqualTo(0.6f * 0.9667f).Within(0.035f));
        }

        [UnityTest]
        public IEnumerator CustomSRP06_描画後にURPへ戻して緑の面を描ける()
        {
            Receiver(new Color(0.25f, 1f, 1f, 1f));
            MixedLight(0);
            yield return Frames();
            Assert.That(Pixel().r, Is.LessThan(0.3f));
            RestorePipeline();
            Quad(Color.green, -1f, Material(Color.green, "Universal Render Pipeline/Unlit"));
            yield return Frames();
            Assert.That(GraphicsSettings.currentRenderPipeline,
                Is.InstanceOf<UnityEngine.Rendering.Universal.UniversalRenderPipelineAsset>());
            AssertColor(Pixel(), Color.green);
        }

        void Receiver(Color mask)
        {
            var receiver = Quad(Color.white);
            receiver.shadowCastingMode = ShadowCastingMode.Off;
            receiver.lightProbeUsage = LightProbeUsage.Off;
            LightmapSettings.lightmaps = new[] { new LightmapData {
                lightmapColor = Map(Color.black), shadowMask = Map(mask)
            } };
            receiver.lightmapIndex = 0;
            receiver.lightmapScaleOffset = new Vector4(1, 1, 0, 0);
        }

        Light MixedLight(int channel)
        {
            Light light = Directional(Color.white, Vector3.back);
            light.shadows = LightShadows.Hard;
            light.shadowBias = light.shadowNormalBias = 0f;
            light.bakingOutput = new LightBakingOutput {
                isBaked = true, lightmapBakeType = LightmapBakeType.Mixed,
                mixedLightingMode = MixedLightingMode.Shadowmask, occlusionMaskChannel = channel,
                probeOcclusionLightIndex = channel
            };
            return light;
        }

        Texture2D Map(Color color)
        {
            var texture = Track(new Texture2D(2, 2, TextureFormat.RGBAHalf, false, true));
            texture.SetPixels(new[] { color, color, color, color });
            texture.Apply();
            return texture;
        }
    }
}
