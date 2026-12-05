using System.Collections;
using NUnit.Framework;
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.TestTools;
using S = CSharpLearn.CustomSRP.DirectionalShadows;

namespace UnityVerify
{
    public sealed class CustomSRP04Tests : CustomSRPRenderingFixture
    {
        protected override RenderPipelineAsset CreatePipeline() => ScriptableObject.CreateInstance<S.CustomRenderPipelineAsset>();
        protected override string ShaderName => "Custom SRP/04 Lit";

        [UnityTest]
        public IEnumerator CustomSRP04_遮る物の影が受ける面を暗くする()
        {
            int split = S.ShadowSettings.AtlasSplit(8);
            Assert.That(split, Is.EqualTo(4));
            Assert.That(S.ShadowSettings.TileOffset(6, split), Is.EqualTo(new Vector2Int(2, 1)));
            Vector3 atlasPoint = S.Shadows.AtlasMatrix(Matrix4x4.identity, 6, split)
                .MultiplyPoint(new Vector3(-0.5f, 0f, 0f));
            Assert.That(atlasPoint.x, Is.EqualTo(0.5625f).Within(0.00001f));
            Assert.That(atlasPoint.y, Is.EqualTo(0.375f).Within(0.00001f));
            ShadowScene(out _, out _);
            yield return Frames();
            Assert.That(Pixel().maxColorComponent, Is.LessThan(0.06f), "遮る立方体の影の中央");
            Assert.That(Pixel(48, 32).r, Is.GreaterThan(0.5f), "影の外は直接光を受ける");
        }

        [UnityTest]
        public IEnumerator CustomSRP04_影を落とさない物は光を遮らない()
        {
            ShadowScene(out MeshRenderer caster, out _);
            caster.shadowCastingMode = ShadowCastingMode.Off;
            yield return Frames();
            Assert.That(Pixel().r, Is.GreaterThan(0.5f));
        }

        [UnityTest]
        public IEnumerator CustomSRP04_影の強さが半分なら直接光を半分残す()
        {
            Assert.That(S.ShadowSettings.Attenuation(0f, 0.75f), Is.EqualTo(0.25f).Within(0.00001f));
            ShadowScene(out _, out Light light);
            light.shadowStrength = 0f;
            yield return Frames();
            float lit = Pixel().r;
            Assert.That(lit, Is.GreaterThan(0.5f));
            light.shadowStrength = 0.5f;
            yield return Frames();
            Assert.That(Pixel().r, Is.EqualTo(lit * 0.5f).Within(0.045f));
        }

        [UnityTest]
        public IEnumerator CustomSRP04_最大距離の外では直接光が戻る()
        {
            var settings = ((S.CustomRenderPipelineAsset)Pipeline).Shadows;
            Assert.That(settings.DistanceStrength(36f), Is.EqualTo(1f).Within(0.00001f));
            Assert.That(settings.DistanceStrength(38f), Is.EqualTo(0.5f).Within(0.00001f));
            Assert.That(settings.DistanceStrength(40f), Is.EqualTo(0f).Within(0.00001f));
            ShadowScene(out _, out _);
            yield return Frames();
            Assert.That(Pixel().r, Is.LessThan(0.06f));
            settings.MaxDistance = 4f;
            yield return Frames();
            Assert.That(Pixel().r, Is.GreaterThan(0.5f));
        }

        [UnityTest]
        public IEnumerator CustomSRP04_切り抜かれた画素は影を落とさない()
        {
            ShadowScene(out MeshRenderer caster, out _);
            Material material = caster.sharedMaterial;
            material.SetColor("_BaseColor", new Color(1f, 1f, 1f, 0f));
            material.SetFloat("_Cutoff", 0.5f);
            material.EnableKeyword("_CLIPPING");
            material.EnableKeyword("_SHADOWS_CLIP");
            yield return Frames();
            Assert.That(Pixel().r, Is.GreaterThan(0.5f));
        }

        [UnityTest]
        public IEnumerator CustomSRP04_影の描画後も元のURPへ戻せる()
        {
            ShadowScene(out _, out _);
            yield return Frames();
            Assert.That(Pixel().r, Is.LessThan(0.06f));
            RestorePipeline();
            Quad(Color.green, -2f, Material(Color.green, "Universal Render Pipeline/Unlit"));
            yield return Frames();
            Assert.That(GraphicsSettings.currentRenderPipeline,
                Is.InstanceOf<UnityEngine.Rendering.Universal.UniversalRenderPipelineAsset>());
            AssertColor(Pixel(), Color.green);
        }

        void ShadowScene(out MeshRenderer caster, out Light light)
        {
            MeshRenderer receiver = Quad(Color.white);
            receiver.shadowCastingMode = ShadowCastingMode.Off;
            receiver.receiveShadows = true;
            var instance = Track(GameObject.CreatePrimitive(PrimitiveType.Cube));
            instance.name = "Shadow caster offset from the camera ray";
            instance.layer = 30;
            instance.transform.position = new Vector3(-0.75f, 0f, -0.75f);
            instance.transform.localScale = Vector3.one * 0.6f;
            caster = instance.GetComponent<MeshRenderer>();
            caster.sharedMaterial = Material(Color.white);
            caster.shadowCastingMode = ShadowCastingMode.On;
            light = Directional(Color.white, new Vector3(-1f, 0f, -1f).normalized);
            light.shadows = LightShadows.Hard;
            light.shadowStrength = 1f;
            light.shadowBias = 0f;
            light.shadowNormalBias = 0f;
        }
    }
}
