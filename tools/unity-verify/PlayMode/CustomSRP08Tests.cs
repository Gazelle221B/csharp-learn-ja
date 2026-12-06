using System.Collections;
using NUnit.Framework;
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.TestTools;
using S = CSharpLearn.CustomSRP.ComplexMaps;

namespace UnityVerify
{
    public sealed class CustomSRP08Tests : CustomSRPRenderingFixture
    {
        SphericalHarmonicsL2 previousAmbient;
        AmbientMode previousAmbientMode;
        Color previousAmbientLight;
        float previousAmbientIntensity;
        DefaultReflectionMode previousReflectionMode;
        Texture previousReflection;
        protected override RenderPipelineAsset CreatePipeline() => ScriptableObject.CreateInstance<S.CustomRenderPipelineAsset>();
        protected override string ShaderName => "Custom SRP/08 Lit";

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
        public IEnumerator CustomSRP08_マスクの赤で金属らしさをアルファで滑らかさを変える()
        {
            Material material = Material(Color.white);
            material.SetFloat("_Metallic", 1f);
            Map(material, "_MaskMap", new Color(0f, 1f, 1f, 0f), "_MASK_MAP");
            Receiver(material);
            Light light = Directional(Color.white, Vector3.back);
            yield return Frames();
            AssertColor(Pixel(), Color.white * 0.9666665f);
            Map(material, "_MaskMap", new Color(1f, 1f, 1f, 0f), "_MASK_MAP");
            yield return Frames();
            AssertColor(Pixel(), Color.white * 0.1666633f);
            material.SetFloat("_Metallic", 0f);
            material.SetFloat("_Smoothness", 1f);
            material.SetColor("_BaseColor", Color.white * 0.2f);
            yield return Frames();
            AssertColor(Pixel(), Color.white * 0.1986665f, 0.015f);
            Map(material, "_MaskMap", new Color(1f, 1f, 1f, 0.5f), "_MASK_MAP");
            yield return Frames();
            AssertColor(Pixel(), Color.white * 0.4052651f, 0.015f);
        }

        [UnityTest]
        public IEnumerator CustomSRP08_くぼみの緑成分は間接光だけを弱める()
        {
            Material material = Material(Color.white * 0.1f);
            material.SetFloat("_Occlusion", 1f);
            Map(material, "_MaskMap", Color.white, "_MASK_MAP");
            var receiver = Receiver(material);
            receiver.lightProbeUsage = LightProbeUsage.CustomProvided;
            var ambient = new SphericalHarmonicsL2();
            ambient.AddAmbientLight(Color.white);
            var properties = new MaterialPropertyBlock();
            properties.CopySHCoefficientArraysFrom(new[] { ambient });
            receiver.SetPropertyBlock(properties);
            yield return Frames();
            float unoccluded = Pixel().r;
            Assert.That(unoccluded, Is.EqualTo(0.096f).Within(0.02f));
            Map(material, "_MaskMap", new Color(1f, 0.25f, 1f, 1f), "_MASK_MAP");
            yield return Frames();
            float occluded = Pixel().r;
            Assert.That(occluded, Is.EqualTo(unoccluded * 0.25f).Within(0.008f));
            Directional(Color.white, Vector3.back);
            yield return Frames();
            Assert.That(Pixel().r - occluded, Is.EqualTo(0.1026665f).Within(0.015f));
        }

        [UnityTest]
        public IEnumerator CustomSRP08_細部の明るさは平方根で混ぜマスクの青で制限する()
        {
            Material material = Material(Color.white);
            Map(material, "_BaseMap", Color.white * 0.25f);
            Map(material, "_DetailMap", new Color(0.75f, 0.5f, 0.5f, 1f), "_DETAIL_MAP");
            material.SetFloat("_DetailAlbedo", 1f);
            material.SetFloat("_DetailSmoothness", 0f);
            Receiver(material);
            Directional(Color.white, Vector3.back);
            yield return Frames();
            // sqrt(0.25) = 0.5, lerp(0.5, 1, 0.5)^2 = 0.5625.
            AssertColor(Pixel(), Color.white * 0.5466665f, 0.02f);
            Map(material, "_DetailMap", new Color(0.6f, 0.5f, 0.5f, 1f), "_DETAIL_MAP");
            yield return Frames();
            // The lesson diagram uses lerp(sqrt(0.25), 1, 0.2)^2 = 0.36.
            AssertColor(Pixel(), Color.white * 0.3522665f, 0.02f);
            Map(material, "_MaskMap", new Color(1f, 1f, 0f, 1f), "_MASK_MAP");
            yield return Frames();
            AssertColor(Pixel(), Color.white * 0.2466665f, 0.02f);
        }

        [UnityTest]
        public IEnumerator CustomSRP08_細部の青成分は滑らかさを零点二から零点六へ変える()
        {
            Material material = Material(Color.white * 0.2f);
            material.SetFloat("_Smoothness", 0.2f);
            material.SetFloat("_DetailAlbedo", 0f);
            material.SetFloat("_DetailSmoothness", 1f);
            Map(material, "_DetailMap", new Color(0.5f, 0.5f, 0.5f, 1f), "_DETAIL_MAP");
            Receiver(material);
            Directional(Color.white, Vector3.back);
            yield return Frames();
            AssertColor(Pixel(), Color.white * 0.2134148f, 0.015f);
            Map(material, "_DetailMap", new Color(0.5f, 0.5f, 0.75f, 1f), "_DETAIL_MAP");
            yield return Frames();
            // lerp(0.2, 1, 0.5) = 0.6 before the direct-light BRDF.
            AssertColor(Pixel(), Color.white * 0.7833939f, 0.02f);
        }

        [UnityTest]
        public IEnumerator CustomSRP08_通常と細部の法線マップは横からの光を受ける向きを変える()
        {
            Material material = Material(Color.white);
            material.SetFloat("_NormalScale", 1f);
            material.SetFloat("_DetailNormalScale", 1f);
            Receiver(material);
            Directional(Color.white, Vector3.right);
            yield return Frames();
            AssertColor(Pixel(), Color.black, 0.01f);
            Map(material, "_NormalMap", new Color(0.8f, 0.5f, 1f, 1f), "_NORMAL_MAP");
            yield return Frames();
            AssertColor(Pixel(), Color.white * 0.584f, 0.025f);
            Map(material, "_NormalMap", new Color(0.5f, 0.5f, 1f, 1f));
            Map(material, "_DetailMap", new Color(0.5f, 0.5f, 0.5f, 1f), "_DETAIL_MAP");
            Map(material, "_DetailNormalMap", new Color(0.8f, 0.5f, 1f, 1f));
            yield return Frames();
            AssertColor(Pixel(), Color.white * 0.584f, 0.025f);
        }

        [UnityTest]
        public IEnumerator CustomSRP08_マップの描画後にURPの緑の面を描ける()
        {
            Material material = Material(Color.white);
            Map(material, "_BaseMap", Color.red);
            Receiver(material);
            Directional(Color.white, Vector3.back);
            yield return Frames();
            Assert.That(Pixel().r, Is.GreaterThan(0.9f));
            Assert.That(Pixel().g, Is.LessThan(0.02f));
            RestorePipeline();
            Quad(Color.green, -1f, Material(Color.green, "Universal Render Pipeline/Unlit"));
            yield return Frames();
            Assert.That(GraphicsSettings.currentRenderPipeline,
                Is.InstanceOf<UnityEngine.Rendering.Universal.UniversalRenderPipelineAsset>());
            AssertColor(Pixel(), Color.green);
        }

        MeshRenderer Receiver(Material material)
        {
            var receiver = Quad(Color.white, 0f, material);
            receiver.lightProbeUsage = LightProbeUsage.CustomProvided;
            receiver.reflectionProbeUsage = ReflectionProbeUsage.BlendProbesAndSkybox;
            var properties = new MaterialPropertyBlock();
            properties.CopySHCoefficientArraysFrom(new[] { new SphericalHarmonicsL2() });
            receiver.SetPropertyBlock(properties);
            return receiver;
        }

        void Map(Material material, string property, Color color, string keyword = null)
        {
            var texture = Track(new Texture2D(2, 2, TextureFormat.RGBAHalf, false, true));
            texture.SetPixels(new[] { color, color, color, color });
            texture.Apply();
            material.SetTexture(property, texture);
            if (keyword != null) material.EnableKeyword(keyword);
        }
    }
}
