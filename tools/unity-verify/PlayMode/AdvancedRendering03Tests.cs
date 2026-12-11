using System.Collections;
using NUnit.Framework;
using UnityEngine;
using UnityEngine.TestTools;
using AR03 = CSharpLearn.AdvancedRendering.SurfaceDisplacement;

namespace UnityVerify
{
    // Advanced Rendering 第3回（面の変位）のテストです。
    // 高さの画像で頂点を動かしたときの、形（画面の広さ）・影・陰影・視界の外を捨てる処理を、画素で確かめます。
    public sealed class AdvancedRendering03Tests
    {
        const int Size = 256;
        readonly AdvancedRenderingTestKit kit = new AdvancedRenderingTestKit();

        [SetUp] public void SetUp() => kit.SetUp();

        [UnityTearDown] public IEnumerator TearDown() => kit.TearDown();

        static Shader DisplacementShader => Shader.Find(AR03.AdvancedRendering03Scene.ShaderName);

        static void RequireTessellation()
        {
            if (!SystemInfo.supportsTessellationShaders) Assert.Ignore("この環境はテッセレーションに対応していません。");
        }

        Material NewMaterial(Texture2D heights, float strength, float factor = 1f)
        {
            Material material = kit.Track(AR03.AdvancedRendering03Scene.NewMaterial(DisplacementShader, "Displacement", Color.white));
            material.SetFloat(AR03.AdvancedRendering03Scene.SmoothnessId, 0f);
            material.SetTexture(AR03.AdvancedRendering03Scene.ParallaxMapId, heights);
            material.SetFloat(AR03.AdvancedRendering03Scene.ParallaxStrengthId, strength);
            material.SetFloat(AR03.AdvancedRendering03Scene.TessellationUniformId, factor);
            return material;
        }

        static int Covered(Texture2D image) => AdvancedRenderingTestKit.CountPixels(image, c => AdvancedRenderingTestKit.Luminance(c) > 0.02f);

        // 真上から、遠近のない（正射影の）カメラで見下ろします。画面の縦は size × 2 です。
        Camera TopDownCamera(float size) =>
            kit.NewCamera(Size, new Vector3(0f, 10f, 0f), Quaternion.Euler(90f, 0f, 0f), orthographicSize: size);

        [UnityTest] public IEnumerator AR03_高さ0点5か強さ0なら頂点は動かない()
        {
            RequireTessellation();
            kit.NewLight(new Vector3(50f, -30f, 0f), false);
            Camera camera = kit.NewCamera(Size, new Vector3(0f, 0f, -3f), Quaternion.identity);
            GameObject sphere = kit.NewPrimitive(PrimitiveType.Sphere, NewMaterial(kit.ConstantHeights(1f), 0f), Vector3.zero, Vector3.one * 2f);

            Texture2D zeroStrength = null, middleHeight = null, raised = null;
            yield return kit.Render(camera, image => zeroStrength = image);
            sphere.GetComponent<Renderer>().sharedMaterial = NewMaterial(kit.ConstantHeights(0.5f), 0.6f);
            yield return kit.Render(camera, image => middleHeight = image);
            sphere.GetComponent<Renderer>().sharedMaterial = NewMaterial(kit.ConstantHeights(1f), 0.6f);
            yield return kit.Render(camera, image => raised = image);

            TestContext.Out.WriteLine($"[measure] AR03 zero-vs-middle max={AdvancedRenderingTestKit.MaxDifference(zeroStrength, middleHeight):F4} covered zero={Covered(zeroStrength)} raised={Covered(raised)}");
            Assert.That(AdvancedRenderingTestKit.MaxDifference(zeroStrength, middleHeight), Is.LessThanOrEqualTo(2f / 255f),
                "高さ 0.5 は「動かさない」なので、強さ 0 と同じ絵になるはずです。");
            Assert.That(Covered(raised), Is.GreaterThan(Covered(zeroStrength) * 1.2f), "高さ 1 なら外へ動いて大きく見えるはずです。");
        }

        [UnityTest] public IEnumerator AR03_球の半径は高さに合わせて0点5プラス強さ掛ける高さ引く0点5になる()
        {
            RequireTessellation();
            kit.NewLight(new Vector3(0f, 0f, 0f), false);
            Camera camera = kit.NewCamera(Size, new Vector3(0f, 0f, -5f), Quaternion.identity, orthographicSize: 1f);
            const float strength = 0.4f;
            GameObject sphere = kit.NewPrimitive(PrimitiveType.Sphere, NewMaterial(kit.ConstantHeights(0.5f), strength), Vector3.zero, Vector3.one);

            Texture2D still = null, up = null, down = null;
            yield return kit.Render(camera, image => still = image);
            sphere.GetComponent<Renderer>().sharedMaterial = NewMaterial(kit.ConstantHeights(1f), strength);
            yield return kit.Render(camera, image => up = image);
            sphere.GetComponent<Renderer>().sharedMaterial = NewMaterial(kit.ConstantHeights(0f), strength);
            yield return kit.Render(camera, image => down = image);

            // 正射影なので、映る広さは半径の2乗に比例します。広さの比の平方根が、半径の比です。
            float r0 = Mathf.Sqrt(Covered(still));
            float upRatio = Mathf.Sqrt(Covered(up)) / r0, downRatio = Mathf.Sqrt(Covered(down)) / r0;
            TestContext.Out.WriteLine($"[measure] AR03 radius up={upRatio:F4} down={downRatio:F4} pixels still={Covered(still)}");
            // 球の半径は 0.5。高さ 1 なら (1 − 0.5) × 0.4 = 0.2 外へ、高さ 0 なら 0.2 内へ動きます。
            Assert.That(upRatio, Is.EqualTo(0.7f / 0.5f).Within(0.02f));
            Assert.That(downRatio, Is.EqualTo(0.3f / 0.5f).Within(0.02f));
        }

        // 真ん中の 2 × 2 だけが高さ 1、ほかは高さ 0.5（動かさない）の画像です。板（10 × 10）の真ん中が台のように持ち上がります。
        Texture2D PlateauHeights()
        {
            const int size = 64;
            var texture = kit.Track(new Texture2D(size, size, TextureFormat.RGBA32, false, true)
            {
                name = "Plateau heights",
                wrapMode = TextureWrapMode.Clamp,
                filterMode = FilterMode.Bilinear,
            });
            var pixels = new Color[size * size];
            for (int y = 0; y < size; y++)
            {
                for (int x = 0; x < size; x++)
                {
                    bool inside = Mathf.Abs(x + 0.5f - size * 0.5f) < size * 0.1f && Mathf.Abs(y + 0.5f - size * 0.5f) < size * 0.1f;
                    float h = inside ? 1f : 0.5f;
                    pixels[y * size + x] = new Color(h, h, h, 1f);
                }
            }
            texture.SetPixels(pixels);
            texture.Apply(false);
            return texture;
        }

        [UnityTest] public IEnumerator AR03_持ち上げた所は影のパスでも持ち上がり平らな所に影を落とす()
        {
            RequireTessellation();
            // 光は +Z の向きへ、45 度の角度で下りてきます。台の +Z 側に、台の高さと同じ長さの影ができるはずです。
            kit.NewLight(new Vector3(45f, 0f, 0f), true);
            Camera camera = TopDownCamera(3f);
            GameObject plane = kit.NewPrimitive(PrimitiveType.Plane, NewMaterial(PlateauHeights(), 0f, 16f), Vector3.zero, Vector3.one, true);

            Texture2D flat = null, raised = null;
            yield return kit.Render(camera, image => flat = image);
            plane.GetComponent<Renderer>().sharedMaterial = NewMaterial(PlateauHeights(), 1f, 16f);
            yield return kit.Render(camera, image => raised = image);

            // 台は x・z が −1〜1、高さ 0.5 です。影は z = 1〜1.5、光の側（z = −1.25）には影がありません。
            Vector2Int shadowSide = AdvancedRenderingTestKit.Pixel(camera, new Vector3(0f, 0f, 1.25f));
            Vector2Int lightSide = AdvancedRenderingTestKit.Pixel(camera, new Vector3(0f, 0f, -1.25f));
            float flatShadowSide = AdvancedRenderingTestKit.LuminanceAround(flat, shadowSide, 2);
            float raisedShadowSide = AdvancedRenderingTestKit.LuminanceAround(raised, shadowSide, 2);
            float raisedLightSide = AdvancedRenderingTestKit.LuminanceAround(raised, lightSide, 2);
            TestContext.Out.WriteLine($"[measure] AR03 shadow flat={flatShadowSide:F4} raised={raisedShadowSide:F4} lightside={raisedLightSide:F4}");
            Assert.That(flatShadowSide, Is.GreaterThan(0.2f));
            Assert.That(raisedShadowSide, Is.LessThan(flatShadowSide * 0.5f), "台の影が、光の反対側に落ちるはずです。");
            Assert.That(raisedLightSide, Is.GreaterThan(flatShadowSide * 0.9f), "光の側には影ができないはずです。");
        }

        [UnityTest] public IEnumerator AR03_頂点を動かしても法線は変わらず陰影は法線マップで付ける()
        {
            RequireTessellation();
            kit.NewLight(new Vector3(40f, 30f, 0f), false);
            Camera camera = TopDownCamera(2f);
            Texture2D heights = kit.Track(AR03.AdvancedRendering03Scene.CreateHeightTexture(AR03.AdvancedRendering03Scene.TextureSize,
                AR03.AdvancedRendering03Scene.BumpHeight, "Bump heights"));
            Texture2D normals = kit.Track(AR03.AdvancedRendering03Scene.CreateNormalMapFromHeights(heights, 1f, "Bump normals"));
            Material displacedOnly = NewMaterial(heights, 0.4f, 8f);
            GameObject plane = kit.NewPrimitive(PrimitiveType.Plane, displacedOnly, Vector3.zero, Vector3.one);

            Texture2D withoutNormals = null, withNormals = null;
            yield return kit.Render(camera, image => withoutNormals = image);
            Material bumped = NewMaterial(heights, 0.4f, 8f);
            bumped.SetTexture(AR03.AdvancedRendering03Scene.NormalMapId, normals);
            bumped.SetFloat(AR03.AdvancedRendering03Scene.BumpScaleId, 0.4f * AR03.AdvancedRendering03Scene.TextureSize / 10f);
            plane.GetComponent<Renderer>().sharedMaterial = bumped;
            yield return kit.Render(camera, image => withNormals = image);

            float Range(Texture2D image)
            {
                float min = float.MaxValue, max = float.MinValue;
                for (int y = Size / 4; y < Size * 3 / 4; y += 2)
                {
                    for (int x = Size / 4; x < Size * 3 / 4; x += 2)
                    {
                        float value = AdvancedRenderingTestKit.Luminance(image.GetPixel(x, y));
                        min = Mathf.Min(min, value);
                        max = Mathf.Max(max, value);
                    }
                }
                return max - min;
            }
            TestContext.Out.WriteLine($"[measure] AR03 range without={Range(withoutNormals):F4} with={Range(withNormals):F4}");
            Assert.That(Range(withoutNormals), Is.LessThan(0.02f), "頂点を動かしても頂点の法線は上を向いたままなので、明るさは一定のはずです。");
            Assert.That(Range(withNormals), Is.GreaterThan(0.2f), "高さに合わせた法線マップを重ねると、こぶに陰影が付くはずです。");
        }

        // カメラを板の端の上 1.5 に置き、水平に +Z を見ます。高さ 1・強さ 1 で板全体を 0.5 持ち上げると、
        // 元の位置では視界の下にあった三角形の一部が、持ち上がって視界に入ります。
        IEnumerator RenderLiftedPlane(bool culling, float bias, System.Action<Texture2D> done)
        {
            Camera camera = kit.NewCamera(Size, new Vector3(0f, 1.5f, -5f), Quaternion.identity);
            Material material = NewMaterial(kit.ConstantHeights(1f), 1f);
            AR03.AdvancedRendering03Scene.SetCulling(material, culling);
            material.SetFloat(AR03.AdvancedRendering03Scene.TessellationCullingBiasId, bias);
            GameObject plane = kit.NewPrimitive(PrimitiveType.Plane, material, Vector3.zero, Vector3.one);
            yield return kit.Render(camera, done);
            Object.Destroy(plane);
        }

        [UnityTest] public IEnumerator AR03_視界の外を捨てても余白があれば絵は変わらず余白0だと穴が開く()
        {
            RequireTessellation();
            kit.NewLight(new Vector3(50f, 0f, 0f), false);
            Texture2D off = null, withBias = null, noBias = null;
            yield return RenderLiftedPlane(false, 0.5f, image => off = image);
            yield return RenderLiftedPlane(true, 0.5f, image => withBias = image);
            yield return RenderLiftedPlane(true, 0f, image => noBias = image);

            Assert.That(AdvancedRenderingTestKit.MaxDifference(off, withBias), Is.LessThanOrEqualTo(1f / 255f),
                "余白（強さ × 0.5）を残せば、捨てるのは本当に見えない三角形だけのはずです。");
            int holes = Covered(off) - Covered(noBias);
            TestContext.Out.WriteLine($"[measure] AR03 culling off-vs-bias max={AdvancedRenderingTestKit.MaxDifference(off, withBias):F4} holes={holes} covered={Covered(off)}");
            Assert.That(holes, Is.GreaterThan(Size * 4), $"余白 0 だと、持ち上がって見えるはずの三角形まで捨てて穴が開くはずです（{holes} 画素）。");
        }
    }
}
