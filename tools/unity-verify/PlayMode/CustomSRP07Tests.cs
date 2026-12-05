using System.Collections;
using NUnit.Framework;
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.TestTools;
using S = CSharpLearn.CustomSRP.LodAndReflections;

namespace UnityVerify
{
    public sealed class CustomSRP07Tests : CustomSRPRenderingFixture
    {
        SphericalHarmonicsL2 previousAmbient;
        AmbientMode previousMode;
        Color previousAmbientLight;
        float previousAmbientIntensity;
        protected override RenderPipelineAsset CreatePipeline() => ScriptableObject.CreateInstance<S.CustomRenderPipelineAsset>();
        protected override string ShaderName => "Custom SRP/07 Lit";

        [SetUp]
        public void SaveEnvironment()
        {
            previousAmbient = RenderSettings.ambientProbe;
            previousMode = RenderSettings.ambientMode;
            previousAmbientLight = RenderSettings.ambientLight;
            previousAmbientIntensity = RenderSettings.ambientIntensity;
            RenderSettings.ambientMode = AmbientMode.Flat;
            RenderSettings.ambientLight = Color.black;
            RenderSettings.ambientIntensity = 0f;
            RenderSettings.ambientProbe = new SphericalHarmonicsL2();
        }

        [TearDown]
        public void RestoreEnvironment()
        {
            RenderSettings.ambientMode = previousMode;
            RenderSettings.ambientLight = previousAmbientLight;
            RenderSettings.ambientIntensity = previousAmbientIntensity;
            RenderSettings.ambientProbe = previousAmbient;
        }

        [UnityTest]
        public IEnumerator CustomSRP07_金属は光源なしでもプローブの赤い環境を映す()
        {
            Probe(Color.red);
            Material material = Metal(Color.white, 1f);
            Receiver(material);
            yield return Frames();
            AssertColor(Pixel(), Color.red);
        }

        [UnityTest]
        public IEnumerator CustomSRP07_金属の色は環境の反射色に掛かる()
        {
            Probe(Color.white);
            Receiver(Metal(new Color(0.2f, 0.4f, 0.6f), 1f));
            yield return Frames();
            AssertColor(Pixel(), new Color(0.2f, 0.4f, 0.6f));
        }

        [UnityTest]
        public IEnumerator CustomSRP07_粗い面はぼけた最終ミップを半分の明るさで読む()
        {
            Probe(Color.red, Color.blue);
            Receiver(Metal(Color.white, 0f));
            yield return Frames();
            AssertColor(Pixel(), new Color(0f, 0f, 0.5f));
        }

        [UnityTest]
        public IEnumerator CustomSRP07_斜めの面はフレネルを有効にすると反射が強まる()
        {
            Probe(Color.white);
            Material material = Material(Color.black);
            material.SetFloat("_Smoothness", 1f);
            material.SetFloat("_Fresnel", 0f);
            var receiver = Receiver(material);
            receiver.transform.rotation = Quaternion.Euler(0f, 60f, 0f);
            receiver.transform.localScale = Vector3.one * 6f;
            yield return Frames();
            Color disabled = Pixel();
            material.SetFloat("_Fresnel", 1f);
            yield return Frames();
            Color enabled = Pixel();
            AssertColor(disabled, new Color(0.04f, 0.04f, 0.04f));
            Assert.That(enabled.r, Is.EqualTo(0.1f).Within(0.025f));
            Assert.That(enabled.r, Is.GreaterThan(disabled.r + 0.035f));
        }

        [UnityTest]
        public IEnumerator CustomSRP07_LODGroupは高詳細と低詳細の描画対象を切り替える()
        {
            var high = Quad(Color.red, 0f, Material(Color.red, "Custom SRP/07 Unlit"));
            var low = Quad(Color.green, 0f, Material(Color.green, "Custom SRP/07 Unlit"));
            var group = Track(new GameObject("LOD test")).AddComponent<LODGroup>();
            high.transform.SetParent(group.transform);
            low.transform.SetParent(group.transform);
            group.SetLODs(new[] { new LOD(0.6f, new Renderer[] { high }) { fadeTransitionWidth = 0.5f },
                new LOD(0.1f, new Renderer[] { low }) });
            group.fadeMode = LODFadeMode.CrossFade;
            group.animateCrossFading = false;
            group.RecalculateBounds();
            group.ForceLOD(0);
            yield return Frames();
            AssertColor(Pixel(), Color.red);
            group.ForceLOD(1);
            yield return Frames();
            AssertColor(Pixel(), Color.green);
            float previousBias = QualitySettings.lodBias;
            try
            {
                QualitySettings.lodBias = 1f;
                group.size = 2.8f;
                group.ForceLOD(-1);
                yield return Frames();
                int red = 0, green = 0, black = 0;
                Color[] pixels = Pixels();
                for (int y = 20; y < 44; y++)
                    for (int x = 20; x < 44; x++)
                    {
                        Color pixel = pixels[y * Size + x];
                        if (pixel.r > 0.8f) red++;
                        else if (pixel.g > 0.8f) green++;
                        else black++;
                    }
                Assert.That(red, Is.GreaterThan(50), "Outgoing LOD must retain some pixels.");
                Assert.That(green, Is.GreaterThan(50), "Incoming LOD must occupy complementary pixels.");
                Assert.That(black, Is.EqualTo(0), "Complementary clipping must leave no holes.");
            }
            finally { QualitySettings.lodBias = previousBias; }
        }

        [UnityTest]
        public IEnumerator CustomSRP07_反射の描画後も元のURPを復元できる()
        {
            Probe(Color.red);
            Receiver(Metal(Color.white, 1f));
            yield return Frames();
            AssertColor(Pixel(), Color.red);
            RestorePipeline();
            Quad(Color.green, -1f, Material(Color.green, "Universal Render Pipeline/Unlit"));
            yield return Frames();
            Assert.That(GraphicsSettings.currentRenderPipeline,
                Is.InstanceOf<UnityEngine.Rendering.Universal.UniversalRenderPipelineAsset>());
            AssertColor(Pixel(), Color.green);
        }

        Material Metal(Color color, float smoothness)
        {
            var material = Material(color);
            material.SetFloat("_Metallic", 1f);
            material.SetFloat("_Smoothness", smoothness);
            return material;
        }

        MeshRenderer Receiver(Material material)
        {
            var receiver = Quad(Color.white, 0f, material);
            receiver.lightProbeUsage = LightProbeUsage.Off;
            receiver.reflectionProbeUsage = ReflectionProbeUsage.Simple;
            return receiver;
        }

        void Probe(Color color, Color? lastMip = null)
        {
            var cube = Track(new Cubemap(64, TextureFormat.RGBAHalf, true));
            for (int mip = 0; mip < cube.mipmapCount; mip++)
            {
                int size = Mathf.Max(1, 64 >> mip);
                Color value = lastMip.HasValue && mip == cube.mipmapCount - 1 ? lastMip.Value : color;
                var pixels = new Color[size * size];
                for (int i = 0; i < pixels.Length; i++) pixels[i] = value;
                for (int face = 0; face < 6; face++) cube.SetPixels(pixels, (CubemapFace)face, mip);
            }
            cube.Apply(false);
            var probe = Track(new GameObject("Pixel test reflection probe")).AddComponent<ReflectionProbe>();
            probe.mode = ReflectionProbeMode.Custom;
            probe.customBakedTexture = cube;
            probe.size = Vector3.one * 30f;
            probe.intensity = 1f;
            probe.importance = 100;
        }
    }
}
