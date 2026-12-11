using System.Collections;
using NUnit.Framework;
using UnityEngine;
using UnityEngine.TestTools;
using AR02 = CSharpLearn.AdvancedRendering.Tessellation;

namespace UnityVerify
{
    // Advanced Rendering 第2回（テッセレーション）のテストです。
    // 四角形をワイヤーフレームの黒い線で描き、線で区切られた明るいかたまり（小さな三角形）を数えて、分かれ方を確かめます。
    public sealed class AdvancedRendering02Tests
    {
        const int Size = 512;
        // 線が集まる角にできる、数画素の切れ端は数えません。
        const int MinRegion = 12;
        readonly AdvancedRenderingTestKit kit = new AdvancedRenderingTestKit();

        [SetUp] public void SetUp() => kit.SetUp();

        [UnityTearDown] public IEnumerator TearDown() => kit.TearDown();

        static Shader TessellationShader => Shader.Find(AR02.AdvancedRendering02Scene.ShaderName);

        static void RequireTessellation()
        {
            if (!SystemInfo.supportsTessellationShaders || !SystemInfo.supportsGeometryShaders)
            {
                Assert.Ignore("この環境はテッセレーションか geometry shader に対応していません。");
            }
        }

        Material NewMaterial(AR02.TessellationMode mode, float factor, AR02.Partitioning partitioning, Color wire, float thickness = 1.5f)
        {
            Material material = kit.Track(AR02.AdvancedRendering02Scene.NewMaterial(TessellationShader, "Tessellation", Color.white));
            material.SetFloat(AR02.AdvancedRendering02Scene.SmoothnessId, 0f);
            material.SetColor(AR02.AdvancedRendering02Scene.WireframeColorId, wire);
            material.SetFloat(AR02.AdvancedRendering02Scene.WireframeThicknessId, thickness);
            material.SetFloat(AR02.AdvancedRendering02Scene.WireframeSmoothingId, 1f);
            AR02.AdvancedRendering02Scene.SetMode(material, mode);
            AR02.AdvancedRendering02Scene.SetPartitioning(material, partitioning);
            material.SetFloat(AR02.AdvancedRendering02Scene.TessellationUniformId, factor);
            return material;
        }

        // 原点に −Z を向いた 4 × 4 の四角形（三角形2つ）を、正面から描きます。光も正面から当てます。
        IEnumerator RenderQuad(Material material, float distance, System.Action<Texture2D> done)
        {
            Camera camera = kit.NewCamera(Size, new Vector3(0f, 0f, -distance), Quaternion.identity);
            GameObject quad = kit.NewPrimitive(PrimitiveType.Quad, material, Vector3.zero, new Vector3(4f, 4f, 1f));
            yield return kit.Render(camera, done);
            Object.Destroy(quad);
        }

        static int CountTriangles(Texture2D image) =>
            AdvancedRenderingTestKit.CountRegions(image, c => AdvancedRenderingTestKit.Luminance(c) > 0.3f, MinRegion);

        [UnityTest] public IEnumerator AR02_係数nで三角形1つがT_n個に分かれる()
        {
            RequireTessellation();
            kit.NewLight(Vector3.zero, false);
            // 係数 n のとき、三角形1つは 1, 6, 13, 24 個に分かれます。四角形は三角形2つなので、その2倍です。
            int[] expected = { 2, 12, 26, 48 };
            for (int n = 1; n <= 4; n++)
            {
                Texture2D image = null;
                yield return RenderQuad(NewMaterial(AR02.TessellationMode.Uniform, n, AR02.Partitioning.Integer, Color.black), 4.2f,
                    rendered => image = rendered);
                TestContext.Out.WriteLine($"[measure] AR02 factor {n} regions={CountTriangles(image)}");
                Assert.That(CountTriangles(image), Is.EqualTo(expected[n - 1]), $"係数 {n}");
            }
        }

        [UnityTest] public IEnumerator AR02_係数2点5の分け方は数え方で変わる()
        {
            RequireTessellation();
            kit.NewLight(Vector3.zero, false);
            Texture2D integer = null, odd = null, even = null, three = null;
            yield return RenderQuad(NewMaterial(AR02.TessellationMode.Uniform, 2.5f, AR02.Partitioning.Integer, Color.black), 4.2f, r => integer = r);
            yield return RenderQuad(NewMaterial(AR02.TessellationMode.Uniform, 3f, AR02.Partitioning.Integer, Color.black), 4.2f, r => three = r);
            yield return RenderQuad(NewMaterial(AR02.TessellationMode.Uniform, 2.5f, AR02.Partitioning.FractionalOdd, Color.black), 4.2f, r => odd = r);
            yield return RenderQuad(NewMaterial(AR02.TessellationMode.Uniform, 2.5f, AR02.Partitioning.FractionalEven, Color.black), 4.2f, r => even = r);

            TestContext.Out.WriteLine($"[measure] AR02 2.5 integer-vs-3 max={AdvancedRenderingTestKit.MaxDifference(integer, three):F4} odd={CountTriangles(odd)} even={CountTriangles(even)} odd-vs-3={AdvancedRenderingTestKit.DifferentFraction(odd, three, 0.2f):F4}");
            // integer は 2.5 を 3 に切り上げるので、係数 3 とまったく同じ絵になります。
            Assert.That(AdvancedRenderingTestKit.MaxDifference(integer, three), Is.LessThanOrEqualTo(1f / 255f));
            // fractional_odd は 3 つに、fractional_even は 4 つに辺を分けますが、分けた長さはそろっていません。
            Assert.That(CountTriangles(odd), Is.EqualTo(26));
            Assert.That(CountTriangles(even), Is.EqualTo(48));
            Assert.That(AdvancedRenderingTestKit.DifferentFraction(odd, three, 0.2f), Is.GreaterThan(0.005f),
                "fractional_odd の 2.5 は、係数 3 と同じ数でも、線の位置が違うはずです。");
        }

        [UnityTest] public IEnumerator AR02_辺の長さで決めると近い物ほど細かく分かれる()
        {
            RequireTessellation();
            kit.NewLight(Vector3.zero, false);
            Texture2D near = null, far = null;
            Material material = NewMaterial(AR02.TessellationMode.Edge, 1f, AR02.Partitioning.Integer, Color.black, 1f);
            material.SetFloat(AR02.AdvancedRendering02Scene.TessellationEdgeLengthId, 100f);
            yield return RenderQuad(material, 4.2f, r => near = r);
            yield return RenderQuad(material, 9f, r => far = r);

            int nearCount = CountTriangles(near), farCount = CountTriangles(far);
            TestContext.Out.WriteLine($"[measure] AR02 edge near={nearCount} far={farCount}");
            Assert.That(farCount, Is.GreaterThanOrEqualTo(2));
            Assert.That(nearCount, Is.GreaterThan(farCount), $"近く {nearCount} 個、遠く {farCount} 個でした。");
        }

        [UnityTest] public IEnumerator AR02_細かく分けても形と影は変わらない()
        {
            RequireTessellation();
            kit.NewLight(new Vector3(50f, -30f, 0f), true);
            Camera camera = kit.NewCamera(256, new Vector3(0f, 2.2f, -4f), Quaternion.Euler(28f, 0f, 0f));
            // 線の色を面の色と同じ白にして、線を見えなくします。残るのは形・陰影・影だけです。
            Material coarse = NewMaterial(AR02.TessellationMode.Uniform, 1f, AR02.Partitioning.FractionalOdd, Color.white);
            Material fine = NewMaterial(AR02.TessellationMode.Uniform, 8f, AR02.Partitioning.FractionalOdd, Color.white);
            Material floor = kit.Track(new Material(Shader.Find("Universal Render Pipeline/Lit")));
            kit.NewPrimitive(PrimitiveType.Plane, floor, Vector3.zero, Vector3.one * 0.6f);
            GameObject sphere = kit.NewPrimitive(PrimitiveType.Sphere, coarse, new Vector3(0f, 0.8f, 0f), Vector3.one * 1.4f, true);

            Texture2D before = null, after = null, noShadow = null;
            yield return kit.Render(camera, image => before = image);
            sphere.GetComponent<Renderer>().sharedMaterial = fine;
            yield return kit.Render(camera, image => after = image);
            sphere.GetComponent<Renderer>().shadowCastingMode = UnityEngine.Rendering.ShadowCastingMode.Off;
            yield return kit.Render(camera, image => noShadow = image);

            TestContext.Out.WriteLine($"[measure] AR02 tessellated-vs-not={AdvancedRenderingTestKit.DifferentFraction(before, after, 4f / 255f):F5} max={AdvancedRenderingTestKit.MaxDifference(before, after):F4} shadow-area={AdvancedRenderingTestKit.DifferentFraction(after, noShadow, 0.05f):F4}");
            // 球が影を落とさない絵と比べて、影の分だけ違うはずです（影が出ていることの確認）。
            Assert.That(AdvancedRenderingTestKit.DifferentFraction(after, noShadow, 0.05f), Is.GreaterThan(0.01f));
            Assert.That(AdvancedRenderingTestKit.DifferentFraction(before, after, 4f / 255f), Is.LessThan(0.002f),
                "分けた点は元の三角形の面の上にあるので、形も影も同じはずです。");
        }

        [UnityTest] public IEnumerator AR02_係数は64で頭打ちになる()
        {
            RequireTessellation();
            kit.NewLight(Vector3.zero, false);
            Texture2D at64 = null, at100 = null, at32 = null;
            yield return RenderQuad(NewMaterial(AR02.TessellationMode.Uniform, 32f, AR02.Partitioning.Integer, Color.black, 0.2f), 4.2f, r => at32 = r);
            yield return RenderQuad(NewMaterial(AR02.TessellationMode.Uniform, 64f, AR02.Partitioning.Integer, Color.black, 0.2f), 4.2f, r => at64 = r);
            yield return RenderQuad(NewMaterial(AR02.TessellationMode.Uniform, 100f, AR02.Partitioning.Integer, Color.black, 0.2f), 4.2f, r => at100 = r);

            TestContext.Out.WriteLine($"[measure] AR02 64-vs-100 max={AdvancedRenderingTestKit.MaxDifference(at64, at100):F4} 32-vs-64={AdvancedRenderingTestKit.DifferentFraction(at32, at64, 0.2f):F4}");
            Assert.That(AdvancedRenderingTestKit.MaxDifference(at64, at100), Is.LessThanOrEqualTo(1f / 255f),
                "GPU が受け付ける係数は 64 までなので、100 を渡しても 64 と同じ分け方になるはずです。");
            Assert.That(AdvancedRenderingTestKit.DifferentFraction(at32, at64, 0.2f), Is.GreaterThan(0.01f),
                "比べる相手の 32 とは、線の数が違うはずです。");
        }
    }
}
