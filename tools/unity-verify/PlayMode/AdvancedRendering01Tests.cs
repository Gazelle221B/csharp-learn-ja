using System.Collections;
using NUnit.Framework;
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.Rendering.Universal;
using UnityEngine.TestTools;
using AR01 = CSharpLearn.AdvancedRendering.FlatWireframe;

namespace UnityVerify
{
    // Advanced Rendering 第1回（平らな陰影とワイヤーフレーム）のテストです。
    // どれも、描いた画面の画素の明るさ・色・幅を数えて確かめます。
    public sealed class AdvancedRendering01Tests
    {
        const int Size = 256;
        readonly AdvancedRenderingTestKit kit = new AdvancedRenderingTestKit();

        [SetUp] public void SetUp() => kit.SetUp();

        [UnityTearDown] public IEnumerator TearDown() => kit.TearDown();

        static Shader FlatShader => Shader.Find(AR01.AdvancedRendering01Scene.FlatShadingShaderName);
        static Shader WireShader => Shader.Find(AR01.AdvancedRendering01Scene.WireframeShaderName);

        static void RequireGeometry()
        {
            if (!SystemInfo.supportsGeometryShaders) Assert.Ignore("この環境は geometry shader に対応していません。");
        }

        // 光沢なし・金属でない、白いマテリアルです。
        Material FlatMaterial(bool flat)
        {
            Material material = kit.Track(AR01.AdvancedRendering01Scene.NewMaterial(FlatShader, flat ? "Flat" : "Smooth", Color.white));
            material.SetFloat(AR01.AdvancedRendering01Scene.SmoothnessId, 0f);
            AR01.AdvancedRendering01Scene.SetFlatShading(material, flat);
            return material;
        }

        Material WireMaterial(Color wire, float thickness, float smoothing)
        {
            Material material = kit.Track(AR01.AdvancedRendering01Scene.NewMaterial(WireShader, "Wireframe", Color.white));
            material.SetFloat(AR01.AdvancedRendering01Scene.SmoothnessId, 0f);
            AR01.AdvancedRendering01Scene.SetWireframe(material, wire, thickness, smoothing);
            return material;
        }

        // 1枚の大きな三角形です。3つの頂点の法線は、左・右・上へ 45 度ずつ開いています。
        // 頂点の法線を混ぜる「なめらかな陰影」なら明るさが場所で変わり、平らな陰影なら一定になるはずです。
        GameObject SpreadNormalTriangle(Material material)
        {
            var mesh = kit.Track(new Mesh { name = "Spread normal triangle" });
            mesh.vertices = new[] { new Vector3(-2f, -1.5f, 0f), new Vector3(2f, -1.5f, 0f), new Vector3(0f, 2f, 0f) };
            mesh.normals = new[]
            {
                new Vector3(-1f, 0f, -1f).normalized, new Vector3(1f, 0f, -1f).normalized, new Vector3(0f, 1f, -1f).normalized,
            };
            mesh.tangents = new[] { new Vector4(1f, 0f, 0f, -1f), new Vector4(1f, 0f, 0f, -1f), new Vector4(1f, 0f, 0f, -1f) };
            mesh.uv = new[] { new Vector2(0f, 0f), new Vector2(1f, 0f), new Vector2(0.5f, 1f) };
            // カメラ（−Z の側）から見て時計回りが表です。
            mesh.triangles = new[] { 0, 2, 1 };
            mesh.RecalculateBounds();
            GameObject created = kit.Track(new GameObject("Triangle", typeof(MeshFilter), typeof(MeshRenderer)));
            created.GetComponent<MeshFilter>().sharedMesh = mesh;
            var renderer = created.GetComponent<MeshRenderer>();
            renderer.sharedMaterial = material;
            renderer.shadowCastingMode = ShadowCastingMode.Off;
            return created;
        }

        // 三角形の内側の点（頂点寄り3つと真ん中）の明るさの、最大と最小の差です。
        static float BrightnessRange(Texture2D image, Camera camera)
        {
            Vector3 a = new Vector3(-2f, -1.5f, 0f), b = new Vector3(2f, -1.5f, 0f), c = new Vector3(0f, 2f, 0f);
            Vector3 center = (a + b + c) / 3f;
            float min = float.MaxValue, max = float.MinValue;
            foreach (Vector3 corner in new[] { a, b, c, center })
            {
                Vector3 point = Vector3.Lerp(center, corner, 0.7f);
                float value = AdvancedRenderingTestKit.LuminanceAround(image, AdvancedRenderingTestKit.Pixel(camera, point), 1);
                min = Mathf.Min(min, value);
                max = Mathf.Max(max, value);
            }
            return max - min;
        }

        [UnityTest] public IEnumerator AR01_平らな陰影は三角形の中で明るさが一定()
        {
            kit.NewLight(new Vector3(0f, 30f, 0f), false);
            Camera camera = kit.NewCamera(Size, new Vector3(0f, 0f, -6f), Quaternion.identity);
            GameObject triangle = SpreadNormalTriangle(FlatMaterial(false));

            Texture2D smooth = null, flat = null;
            yield return kit.Render(camera, image => smooth = image);
            triangle.GetComponent<Renderer>().sharedMaterial = FlatMaterial(true);
            yield return kit.Render(camera, image => flat = image);

            float smoothRange = BrightnessRange(smooth, camera), flatRange = BrightnessRange(flat, camera);
            TestContext.Out.WriteLine($"[measure] AR01 brightness range smooth={smoothRange:F4} flat={flatRange:F4}");
            Assert.That(smoothRange, Is.GreaterThan(0.2f), "なめらかな陰影は、頂点の法線を混ぜるので場所で明るさが変わるはずです。");
            Assert.That(flatRange, Is.LessThan(0.01f), "平らな陰影は、三角形の中で明るさが変わらないはずです。");
        }

        [UnityTest] public IEnumerator AR01_画素の差から求めた法線と三角形から求めた法線は同じ絵になる()
        {
            RequireGeometry();
            kit.NewLight(new Vector3(30f, 40f, 0f), false);
            Camera camera = kit.NewCamera(Size, new Vector3(0f, 0f, -3.2f), Quaternion.identity);
            GameObject sphere = kit.NewPrimitive(PrimitiveType.Sphere, FlatMaterial(true), Vector3.zero, Vector3.one * 2f);
            // 線の色を面の色と同じ白にすると、ワイヤーフレームのシェーダーは「三角形の法線で平らにした絵」だけになります。
            Material wire = WireMaterial(Color.white, 1f, 1f);

            Texture2D derivative = null, geometry = null, smooth = null;
            yield return kit.Render(camera, image => derivative = image);
            sphere.GetComponent<Renderer>().sharedMaterial = wire;
            yield return kit.Render(camera, image => geometry = image);
            sphere.GetComponent<Renderer>().sharedMaterial = FlatMaterial(false);
            yield return kit.Render(camera, image => smooth = image);

            TestContext.Out.WriteLine($"[measure] AR01 derivative-vs-geometry={AdvancedRenderingTestKit.DifferentFraction(derivative, geometry, 3f / 255f):F5} derivative-vs-smooth={AdvancedRenderingTestKit.DifferentFraction(derivative, smooth, 3f / 255f):F4} max={AdvancedRenderingTestKit.MaxDifference(derivative, geometry):F4}");
            Assert.That(AdvancedRenderingTestKit.DifferentFraction(derivative, geometry, 3f / 255f), Is.LessThan(0.002f),
                "ddx・ddy の法線と、geometry のプログラムで求めた法線は、同じ平らな面になるはずです。");
            Assert.That(AdvancedRenderingTestKit.DifferentFraction(derivative, smooth, 3f / 255f), Is.GreaterThan(0.1f),
                "比べる相手のなめらかな陰影とは、はっきり違うはずです。");
        }

        // 原点に −Z を向いた 4 × 4 の四角形（三角形2つ）を置き、黒い線のワイヤーフレームで描きます。
        // 四角形の対角線は、左下から右上へ通ります（画面の真ん中を通ります）。
        IEnumerator RenderWireQuad(float distance, float thickness, Color wire, System.Action<Texture2D, Camera> done)
        {
            Camera camera = kit.NewCamera(Size, new Vector3(0f, 0f, -distance), Quaternion.identity);
            GameObject quad = kit.NewPrimitive(PrimitiveType.Quad, WireMaterial(wire, thickness, 1f), Vector3.zero, new Vector3(4f, 4f, 1f));
            Texture2D image = null;
            yield return kit.Render(camera, rendered => image = rendered);
            Object.Destroy(quad);
            done(image, camera);
        }

        [UnityTest] public IEnumerator AR01_線は三角形の辺の上だけに出る()
        {
            RequireGeometry();
            kit.NewLight(Vector3.zero, false);
            Texture2D image = null;
            Camera camera = null;
            yield return RenderWireQuad(4f, 1f, Color.black, (rendered, used) => { image = rendered; camera = used; });

            // 対角線の上（画面の真ん中）は線の色、2つの三角形の重心は面の色です。
            float onDiagonal = AdvancedRenderingTestKit.LuminanceAround(image, AdvancedRenderingTestKit.Pixel(camera, Vector3.zero), 0);
            float centroidA = AdvancedRenderingTestKit.LuminanceAround(image,
                AdvancedRenderingTestKit.Pixel(camera, new Vector3(2f, -2f, 0f) / 3f), 1);
            float centroidB = AdvancedRenderingTestKit.LuminanceAround(image,
                AdvancedRenderingTestKit.Pixel(camera, new Vector3(-2f, 2f, 0f) / 3f), 1);
            Assert.That(onDiagonal, Is.LessThan(0.05f));
            Assert.That(centroidA, Is.GreaterThan(0.5f));
            Assert.That(centroidB, Is.GreaterThan(0.5f));
        }

        [UnityTest] public IEnumerator AR01_線の幅は距離が変わっても画素で同じ()
        {
            RequireGeometry();
            kit.NewLight(Vector3.zero, false);
            Texture2D near = null, far = null;
            yield return RenderWireQuad(4f, 1f, Color.black, (rendered, used) => near = rendered);
            yield return RenderWireQuad(7f, 1f, Color.black, (rendered, used) => far = rendered);

            int nearWidth = AdvancedRenderingTestKit.DarkRun(near, Size / 2, Size / 2, 0.25f);
            int farWidth = AdvancedRenderingTestKit.DarkRun(far, Size / 2, Size / 2, 0.25f);
            TestContext.Out.WriteLine($"[measure] AR01 width near={nearWidth} far={farWidth}");
            Assert.That(nearWidth, Is.GreaterThan(1));
            Assert.That(Mathf.Abs(nearWidth - farWidth), Is.LessThanOrEqualTo(1),
                $"fwidth で太さを決めるので、近く（{nearWidth} 画素）でも遠く（{farWidth} 画素）でも線の幅は同じはずです。");
        }

        [UnityTest] public IEnumerator AR01_太さを上げると線が太くなり色も変えられる()
        {
            RequireGeometry();
            kit.NewLight(Vector3.zero, false);
            Texture2D thin = null, thick = null, red = null;
            Camera camera = null;
            yield return RenderWireQuad(4f, 1f, Color.black, (rendered, used) => thin = rendered);
            yield return RenderWireQuad(4f, 4f, Color.black, (rendered, used) => thick = rendered);
            yield return RenderWireQuad(4f, 1f, Color.red, (rendered, used) => { red = rendered; camera = used; });

            int thinWidth = AdvancedRenderingTestKit.DarkRun(thin, Size / 2, Size / 2, 0.25f);
            int thickWidth = AdvancedRenderingTestKit.DarkRun(thick, Size / 2, Size / 2, 0.25f);
            TestContext.Out.WriteLine($"[measure] AR01 thickness1={thinWidth} thickness4={thickWidth} red={red.GetPixel(Size / 2, Size / 2)}");
            Assert.That(thickWidth, Is.GreaterThanOrEqualTo(thinWidth + 6), $"太さ 1 で {thinWidth} 画素、太さ 4 で {thickWidth} 画素でした。");

            Color onDiagonal = red.GetPixel(Size / 2, Size / 2);
            Assert.That(onDiagonal.r, Is.GreaterThan(0.3f));
            Assert.That(onDiagonal.g, Is.LessThan(0.02f));
            Assert.That(onDiagonal.b, Is.LessThan(0.02f));
        }

        [UnityTest] public IEnumerator AR01_Deferredでも平らな陰影とワイヤーフレームがForwardと同じに描ける()
        {
            RequireGeometry();
            kit.NewLight(new Vector3(30f, 40f, 0f), false);
            Camera camera = kit.NewCamera(Size, new Vector3(0f, 0f, -5f), Quaternion.identity);
            kit.NewPrimitive(PrimitiveType.Sphere, FlatMaterial(true), new Vector3(-0.9f, 0f, 0f), Vector3.one * 1.6f);
            kit.NewPrimitive(PrimitiveType.Sphere, WireMaterial(new Color(0.1f, 0.1f, 0.2f), 1f, 1f), new Vector3(0.9f, 0f, 0f), Vector3.one * 1.6f);

            Texture2D forward = null, deferred = null;
            kit.SetPath(RenderingMode.Forward);
            yield return kit.Render(camera, image => forward = image);
            kit.SetPath(RenderingMode.Deferred);
            yield return kit.Render(camera, image => deferred = image);

            TestContext.Out.WriteLine($"[measure] AR01 deferred mean={AdvancedRenderingTestKit.MeanDifference(forward, deferred):F5} max={AdvancedRenderingTestKit.MaxDifference(forward, deferred):F4}");
            int lit = AdvancedRenderingTestKit.CountPixels(deferred, c => AdvancedRenderingTestKit.Luminance(c) > 0.05f);
            Assert.That(lit, Is.GreaterThan(Size * Size / 20), "Deferred でも、G バッファのパスで球が描けるはずです。");
            Assert.That(AdvancedRenderingTestKit.MeanDifference(forward, deferred), Is.LessThan(0.01f),
                "G バッファのパスも同じ平らな法線と線の色を書くので、Forward とほぼ同じ絵になるはずです。");
        }
    }
}
