using System.Collections;
using NUnit.Framework;
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.TestTools;
using S = CSharpLearn.CustomSRP.BakedLight;

namespace UnityVerify
{
    public sealed class CustomSRP05Tests : CustomSRPRenderingFixture
    {
        LightmapData[] previousLightmaps;
        LightmapsMode previousLightmapsMode;
        SphericalHarmonicsL2 previousAmbient;
        AmbientMode previousAmbientMode;
        Color previousAmbientLight;
        float previousAmbientIntensity;

        protected override RenderPipelineAsset CreatePipeline() => ScriptableObject.CreateInstance<S.CustomRenderPipelineAsset>();
        protected override string ShaderName => "Custom SRP/05 Lit";

        [SetUp]
        public void SaveBakedLighting()
        {
            previousLightmaps = LightmapSettings.lightmaps;
            previousLightmapsMode = LightmapSettings.lightmapsMode;
            previousAmbient = RenderSettings.ambientProbe;
            previousAmbientMode = RenderSettings.ambientMode;
            previousAmbientLight = RenderSettings.ambientLight;
            previousAmbientIntensity = RenderSettings.ambientIntensity;
            LightmapSettings.lightmaps = System.Array.Empty<LightmapData>();
            LightmapSettings.lightmapsMode = LightmapsMode.NonDirectional;
            RenderSettings.skybox = null;
            RenderSettings.ambientMode = AmbientMode.Flat;
            RenderSettings.ambientLight = Color.black;
            RenderSettings.ambientIntensity = 0f;
            RenderSettings.ambientProbe = new SphericalHarmonicsL2();
        }

        [TearDown]
        public void RestoreBakedLighting()
        {
            LightmapSettings.lightmaps = previousLightmaps;
            LightmapSettings.lightmapsMode = previousLightmapsMode;
            RenderSettings.ambientMode = previousAmbientMode;
            RenderSettings.ambientLight = previousAmbientLight;
            RenderSettings.ambientIntensity = previousAmbientIntensity;
            RenderSettings.ambientProbe = previousAmbient;
        }

        [UnityTest]
        public IEnumerator CustomSRP05_ライトマップはリアルタイム光源がなくても面を照らす()
        {
            MeshRenderer receiver = Quad(new Color(0.8f, 0.6f, 0.4f));
            BindLightmap(receiver, new Color(0.25f, 0.5f, 0.75f));
            yield return Frames();
            AssertColor(Pixel(), new Color(0.192f, 0.288f, 0.288f));
        }

        [UnityTest]
        public IEnumerator CustomSRP05_ライトマップの縮尺と位置で割り当てられた領域を読む()
        {
            MeshRenderer receiver = Quad(Color.white);
            Texture2D map = Lightmap(Color.red, Color.green);
            LightmapSettings.lightmaps = new[] { new LightmapData { lightmapColor = map } };
            receiver.lightmapIndex = 0;
            receiver.lightmapScaleOffset = new Vector4(0.5f, 0.5f, 0.5f, 0f);
            Vector4 transform = receiver.lightmapScaleOffset;
            Vector2 mappedUV = Vector2.Scale(new Vector2(0.25f, 0.5f), new Vector2(transform.x, transform.y))
                + new Vector2(transform.z, transform.w);
            Assert.That(mappedUV.x, Is.EqualTo(0.625f).Within(0.00001f));
            Assert.That(mappedUV.y, Is.EqualTo(0.25f).Within(0.00001f));
            receiver.lightProbeUsage = LightProbeUsage.Off;
            yield return Frames();
            AssertColor(Pixel(), new Color(0f, 0.96f, 0f));
        }

        [UnityTest]
        public IEnumerator CustomSRP05_動く物はプローブの保存した色を受け取る()
        {
            MeshRenderer receiver = Quad(Color.white);
            receiver.lightmapIndex = -1;
            receiver.lightProbeUsage = LightProbeUsage.CustomProvided;
            var probe = new SphericalHarmonicsL2();
            Color irradiance = new Color(0.3f, 0.1f, 0.2f);
            probe.AddAmbientLight(irradiance);
            var properties = new MaterialPropertyBlock();
            properties.CopySHCoefficientArraysFrom(new[] { probe });
            receiver.SetPropertyBlock(properties);
            yield return Frames();
            // Core RP's SampleSH9 converts SH lighting to sRGB in a Gamma project.
            Color sampled = QualitySettings.activeColorSpace == ColorSpace.Gamma ? irradiance.gamma : irradiance;
            AssertColor(Pixel(), sampled * 0.96f);
        }

        [UnityTest]
        public IEnumerator CustomSRP05_発光色は光源なしでその値を足す()
        {
            Material material = Material(Color.black);
            material.SetColor("_EmissionColor", new Color(0.15f, 0.3f, 0.45f));
            Quad(Color.black, 0f, material);
            yield return Frames();
            AssertColor(Pixel(), new Color(0.15f, 0.3f, 0.45f));
        }

        [UnityTest]
        public IEnumerator CustomSRP05_光源と保存した光の両方がない面は黒になる()
        {
            MeshRenderer receiver = Quad(Color.white);
            receiver.lightmapIndex = -1;
            receiver.lightProbeUsage = LightProbeUsage.Off;
            yield return Frames();
            AssertColor(Pixel(), Color.black);
        }

        [UnityTest]
        public IEnumerator CustomSRP05_焼いた光の描画後も元のURPへ戻せる()
        {
            MeshRenderer receiver = Quad(Color.white);
            BindLightmap(receiver, new Color(0.25f, 0.25f, 0.25f));
            yield return Frames();
            AssertColor(Pixel(), new Color(0.24f, 0.24f, 0.24f));
            RestorePipeline();
            Quad(Color.green, -1f, Material(Color.green, "Universal Render Pipeline/Unlit"));
            yield return Frames();
            Assert.That(GraphicsSettings.currentRenderPipeline,
                Is.InstanceOf<UnityEngine.Rendering.Universal.UniversalRenderPipelineAsset>());
            AssertColor(Pixel(), Color.green);
        }

        void BindLightmap(MeshRenderer receiver, Color color)
        {
            LightmapSettings.lightmaps = new[] { new LightmapData { lightmapColor = Lightmap(color, color) } };
            receiver.lightmapIndex = 0;
            receiver.lightmapScaleOffset = new Vector4(1f, 1f, 0f, 0f);
            receiver.lightProbeUsage = LightProbeUsage.Off;
        }

        Texture2D Lightmap(Color left, Color right)
        {
            var map = Track(new Texture2D(2, 1, TextureFormat.RGBAHalf, false, true));
            map.filterMode = FilterMode.Point;
            map.wrapMode = TextureWrapMode.Clamp;
            map.SetPixels(new[] { left, right });
            map.Apply();
            return map;
        }
    }

}
