using System.Collections;
using NUnit.Framework;
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.TestTools;
using S = CSharpLearn.CustomSRP.DirectionalLights;

namespace UnityVerify
{
    public sealed class CustomSRP03Tests : CustomSRPRenderingFixture
    {
        protected override RenderPipelineAsset CreatePipeline() => ScriptableObject.CreateInstance<S.CustomRenderPipelineAsset>();
        protected override string ShaderName => "Custom SRP/03 Lit";

        [UnityTest]
        public IEnumerator CustomSRP03_正面からの光は面の色に光の色を掛ける()
        {
            Quad(new Color(0.4f, 0.2f, 0.1f));
            Directional(Color.white, Vector3.back);
            yield return Frames();
            AssertColor(Pixel(), new Color(0.3906665f, 0.1986665f, 0.1026665f));
        }

        [UnityTest]
        public IEnumerator CustomSRP03_面の裏から来る光は明るさ零になる()
        {
            Quad(Color.white);
            Directional(Color.white, Vector3.forward);
            yield return Frames();
            AssertColor(Pixel(), Color.black);
        }

        [UnityTest]
        public IEnumerator CustomSRP03_六十度の光は内積が半分になる()
        {
            Quad(Color.white);
            Vector3 direction = new Vector3(0.8660254f, 0f, -0.5f);
            Assert.That(S.Lighting.DiffuseFactor(Vector3.back, direction), Is.EqualTo(0.5f).Within(0.00001f));
            Vector3 calculated = S.Lighting.Evaluate(Vector3.one, 0f, 0f,
                Vector3.back, direction, Vector3.back, Vector3.one);
            Assert.That(calculated.x, Is.EqualTo(0.4844443f).Within(0.00001f));
            Directional(Color.white, direction);
            yield return Frames();
            AssertColor(Pixel(), new Color(0.4844443f, 0.4844443f, 0.4844443f));
        }

        [UnityTest]
        public IEnumerator CustomSRP03_二つの平行光源の明るさを足す()
        {
            Quad(Color.white);
            Directional(Color.red, Vector3.back);
            Directional(Color.green, Vector3.back);
            yield return Frames();
            AssertColor(Pixel(), new Color(0.9666665f, 0.9666665f, 0f));
        }

        [UnityTest]
        public IEnumerator CustomSRP03_金属では面の色を鏡面反射へ回す()
        {
            Material material = Material(new Color(0f, 0f, 0.5f));
            material.SetFloat("_Metallic", 1f);
            Quad(Color.white, 0f, material);
            Directional(Color.white, Vector3.back);
            yield return Frames();
            // Roughness 1 gives strength 1 / (1.00001^2 * 6).
            // Metallic 1 removes diffuse, so blue = 0.5 * strength.
            AssertColor(Pixel(), new Color(0f, 0f, 0.0833317f), 0.015f);
        }

        [UnityTest]
        public IEnumerator CustomSRP03_点光源を平行光源として数えない()
        {
            Quad(Color.white);
            Light light = Directional(Color.white, Vector3.back);
            light.type = LightType.Point;
            light.transform.position = new Vector3(0f, 0f, -2f);
            light.range = 10f;
            yield return Frames();
            AssertColor(Pixel(), Color.black);
        }
    }
}
