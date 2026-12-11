using System.Collections;
using NUnit.Framework;
using UnityEngine;
using UnityEngine.TestTools;
using AR07 = CSharpLearn.AdvancedRendering.TriplanarMapping;

namespace UnityVerify
{
    // Advanced Rendering 第7回（Triplanar Mapping）のテストです。
    // 確かめるための表示（Weights：3つの重みを赤・緑・青で、Albedo：光を当てない模様の色）と、光を当てた色を画素で読みます。
    // 画像はどれも色の空間の変換をしない（linear の）画像なので、Gamma でも Linear でも同じ値を読みます。
    public sealed class AdvancedRendering07Tests
    {
        const int Size = 128;
        readonly AdvancedRenderingTestKit kit = new AdvancedRenderingTestKit();

        [SetUp] public void SetUp() => kit.SetUp();

        [UnityTearDown] public IEnumerator TearDown() => kit.TearDown();

        // どこも同じ模様・同じ高さ・平らな法線のマテリアルです。高さが同じなら、高さで重みは変わりません。
        Material NewMaterial(AR07.TriplanarDebugView view, Texture albedo = null, float offset = 0.25f, float exponent = 2f)
        {
            Material material = kit.Track(AR07.AdvancedRendering07Scene.NewMaterial());
            Texture2D mohs = kit.Track(AR07.TriplanarTextures.Solid(AR07.AdvancedRendering07Scene.PlainMohs, true));
            Texture2D normals = kit.Track(AR07.TriplanarTextures.Solid(AR07.AdvancedRendering07Scene.FlatNormal, true));
            albedo ??= kit.Track(AR07.TriplanarTextures.Solid(new Color(0.8f, 0.8f, 0.8f), true));
            AR07.AdvancedRendering07Scene.SetMaps(material, albedo, mohs, normals);
            AR07.AdvancedRendering07Scene.SetTopMaps(material, false, albedo, mohs, normals);
            AR07.AdvancedRendering07Scene.SetBlend(material, 1f, offset, exponent, 0.5f);
            AR07.AdvancedRendering07Scene.SetDebugView(material, view);
            return material;
        }

        // 面の正面から、遠近のない（正射影の）カメラで見ます。
        Camera FacingCamera(Vector3 normal, float size = 1f, Vector3 center = default)
        {
            Quaternion rotation = Quaternion.LookRotation(-normal, Mathf.Abs(normal.y) > 0.99f ? Vector3.forward : Vector3.up);
            return kit.NewCamera(Size, center + normal * 5f, rotation, orthographicSize: size);
        }

        // Unity の Plane（上が +Y）を、法線が normal を向くように置きます。
        GameObject Panel(Material material, Vector3 normal)
        {
            GameObject plane = kit.NewPrimitive(PrimitiveType.Plane, material, Vector3.zero, Vector3.one * 0.3f);
            plane.transform.rotation = Quaternion.FromToRotation(Vector3.up, normal);
            return plane;
        }

        static Color Center(Texture2D image) => image.GetPixel(Size / 2, Size / 2);

        [UnityTest] public IEnumerator AR07_真上を向いた面はXZの模様だけ()
        {
            Panel(NewMaterial(AR07.TriplanarDebugView.Weights), Vector3.up);
            Camera camera = FacingCamera(Vector3.up);
            Texture2D image = null;
            yield return kit.Render(camera, captured => image = captured);

            Color w = Center(image);
            TestContext.Out.WriteLine($"[measure] AR07 up weights x={w.r:F4} y={w.g:F4} z={w.b:F4}");
            Assert.That(w.g, Is.GreaterThan(0.99f), "真上を向いた面は、Y の向きから映す（XZ の面の）模様だけのはずです。");
            Assert.That(w.r + w.b, Is.LessThan(0.01f));
        }

        [UnityTest] public IEnumerator AR07_45度の面は2方向が半分ずつ()
        {
            Vector3 normal = new Vector3(1f, 1f, 0f).normalized;
            GameObject panel = Panel(NewMaterial(AR07.TriplanarDebugView.Weights, offset: 0f, exponent: 1f), normal);
            Camera camera = FacingCamera(normal);
            Texture2D plain = null, sharp = null;
            yield return kit.Render(camera, captured => plain = captured);
            panel.GetComponent<Renderer>().sharedMaterial = NewMaterial(AR07.TriplanarDebugView.Weights, offset: 0.25f, exponent: 8f);
            yield return kit.Render(camera, captured => sharp = captured);

            Color a = Center(plain), b = Center(sharp);
            TestContext.Out.WriteLine($"[measure] AR07 45deg offset0/exp1 x={a.r:F4} y={a.g:F4} z={a.b:F4} / offset0.25/exp8 x={b.r:F4} y={b.g:F4} z={b.b:F4}");
            Assert.That(a.r, Is.EqualTo(0.5f).Within(0.01f), "X と Y の向きが同じだけ傾いた面は、X の重みが半分のはずです。");
            Assert.That(a.g, Is.EqualTo(0.5f).Within(0.01f), "Y の重みも半分のはずです。");
            Assert.That(a.b, Is.LessThan(0.01f), "Z の向きには傾いていないので、Z の重みは 0 のはずです。");
            Assert.That(b.r, Is.EqualTo(0.5f).Within(0.01f), "2つの成分が同じなら、ずらしても何乗しても半分ずつのままのはずです。");
        }

        [UnityTest] public IEnumerator AR07_重みの合計はどの向きでも1()
        {
            kit.NewPrimitive(PrimitiveType.Sphere, NewMaterial(AR07.TriplanarDebugView.Weights), Vector3.zero, Vector3.one * 1.8f);
            Camera camera = kit.NewCamera(Size, new Vector3(2f, 3f, -4f), Quaternion.LookRotation(new Vector3(-2f, -3f, 4f)), orthographicSize: 1f);
            Texture2D image = null;
            yield return kit.Render(camera, captured => image = captured);

            float worst = 0f;
            int count = 0;
            foreach (Color c in image.GetPixels())
            {
                float sum = c.r + c.g + c.b;
                if (sum < 0.3f) continue;
                count++;
                worst = Mathf.Max(worst, Mathf.Abs(sum - 1f));
            }
            TestContext.Out.WriteLine($"[measure] AR07 weight-sum sphere pixels={count} worst={worst:F4}");
            Assert.That(count, Is.GreaterThan(5000), "球が画面に大きく写っているはずです。");
            Assert.That(worst, Is.LessThan(0.02f), "重みを合計で割るので、どの画素でも合計は 1 のはずです。");
        }

        [UnityTest] public IEnumerator AR07_何乗かを上げると混ざる所が狭くなる()
        {
            GameObject sphere = kit.NewPrimitive(PrimitiveType.Sphere, NewMaterial(AR07.TriplanarDebugView.Weights, offset: 0f, exponent: 1f), Vector3.zero, Vector3.one * 1.8f);
            Camera camera = kit.NewCamera(Size, new Vector3(2f, 3f, -4f), Quaternion.LookRotation(new Vector3(-2f, -3f, 4f)), orthographicSize: 1f);
            var counts = new int[3];
            float[] exponents = { 1f, 2f, 8f };
            for (int i = 0; i < exponents.Length; i++)
            {
                sphere.GetComponent<Renderer>().sharedMaterial = NewMaterial(AR07.TriplanarDebugView.Weights, offset: 0f, exponent: exponents[i]);
                Texture2D image = null;
                yield return kit.Render(camera, captured => image = captured);
                // 一番大きい重みが 0.9 より小さい画素は、2つ以上の向きの模様がはっきり混ざっている所です。
                counts[i] = AdvancedRenderingTestKit.CountPixels(image, c => c.r + c.g + c.b > 0.3f && Mathf.Max(c.r, Mathf.Max(c.g, c.b)) < 0.9f);
            }
            Vector3 formula = AR07.AdvancedRendering07Scene.Weights(new Vector3(0.8f, 0.6f, 0f), 0f, 8f);
            TestContext.Out.WriteLine($"[measure] AR07 mixed pixels exp1={counts[0]} exp2={counts[1]} exp8={counts[2]} formula(0.8,0.6) exp8 x={formula.x:F4}");
            Assert.That(counts[1], Is.LessThan(counts[0]), "2 乗すると、混ざる所は狭くなるはずです。");
            Assert.That(counts[2], Is.LessThan(counts[1] / 2), "8 乗すると、混ざる所はさらに狭くなるはずです。");
        }

        [UnityTest] public IEnumerator AR07_上面だけ別の模様が上向きの面に出る()
        {
            Texture2D red = kit.Track(AR07.TriplanarTextures.Solid(new Color(0.8f, 0.2f, 0.2f), true));
            Texture2D green = kit.Track(AR07.TriplanarTextures.Solid(new Color(0.2f, 0.8f, 0.2f), true));
            Material material = NewMaterial(AR07.TriplanarDebugView.Albedo, red);
            kit.NewPrimitive(PrimitiveType.Cube, material, Vector3.zero, Vector3.one);
            // 斜め上から見ると、画面の上半分に上の面、下半分に手前の面が写ります。
            Camera camera = kit.NewCamera(Size, new Vector3(0f, 3f, -3f), Quaternion.Euler(45f, 0f, 0f), orthographicSize: 1f);
            Texture2D off = null, on = null;
            yield return kit.Render(camera, captured => off = captured);
            Texture2D mohs = kit.Track(AR07.TriplanarTextures.Solid(AR07.AdvancedRendering07Scene.PlainMohs, true));
            Texture2D normals = kit.Track(AR07.TriplanarTextures.Solid(AR07.AdvancedRendering07Scene.FlatNormal, true));
            AR07.AdvancedRendering07Scene.SetTopMaps(material, true, green, mohs, normals);
            yield return kit.Render(camera, captured => on = captured);

            Vector2Int top = AdvancedRenderingTestKit.Pixel(camera, new Vector3(0f, 0.5f, 0f));
            Vector2Int front = AdvancedRenderingTestKit.Pixel(camera, new Vector3(0f, 0f, -0.5f));
            Color topOff = off.GetPixel(top.x, top.y), topOn = on.GetPixel(top.x, top.y), frontOn = on.GetPixel(front.x, front.y);
            TestContext.Out.WriteLine($"[measure] AR07 top maps top-off={topOff} top-on={topOn} front-on={frontOn}");
            Assert.That(topOff.r, Is.GreaterThan(topOff.g + 0.4f), "上の面の画像を使わないなら、上の面も赤のはずです。");
            Assert.That(topOn.g, Is.GreaterThan(topOn.r + 0.4f), "上の面の画像を使うと、上を向いた面は緑になるはずです。");
            Assert.That(frontOn.r, Is.GreaterThan(frontOn.g + 0.4f), "横を向いた面は、赤のままのはずです。");
        }

        [UnityTest] public IEnumerator AR07_反対側の面でも模様が裏返らない()
        {
            // 右へ行くほど赤くなる画像です（赤 ＝ U）。どの面を正面から見ても、画面の右ほど赤いはずです。
            // 箱は 0.05〜0.45 の範囲に置きます。U（x・−x・x ＋ 0.5・−x ＋ 0.5・z・−z）が、どの面でも整数をまたがず、画像の端でつながる所が写りません。
            Texture2D ramp = kit.Track(AR07.TriplanarTextures.RedRamp());
            var center = new Vector3(0.25f, 0.25f, 0.25f);
            kit.NewPrimitive(PrimitiveType.Cube, NewMaterial(AR07.TriplanarDebugView.Albedo, ramp, offset: 0.25f, exponent: 8f), center, Vector3.one * 0.4f);
            Vector3[] sides = { Vector3.forward, Vector3.back, Vector3.right, Vector3.left, Vector3.up, Vector3.down };
            var report = new System.Text.StringBuilder();
            foreach (Vector3 side in sides)
            {
                Camera camera = FacingCamera(side, 0.25f, center);
                Texture2D image = null;
                yield return kit.Render(camera, captured => image = captured);
                // 1 画素は 1/256 なので、60 画素離れた2点の U の差は約 0.23 です。
                float left = image.GetPixel(Size / 2 - 30, Size / 2).r, right = image.GetPixel(Size / 2 + 30, Size / 2).r;
                report.Append($" {side}: left={left:F3} right={right:F3}");
                Assert.That(right, Is.GreaterThan(left + 0.15f), $"{side} の面を正面から見ると、右ほど U が大きい（赤い）はずです。");
            }
            TestContext.Out.WriteLine("[measure] AR07 mirror" + report);
        }

        [UnityTest] public IEnumerator AR07_法線マップの傾きが映す向きに合わせて出る()
        {
            // 法線マップは、どこも U の向きへ傾いた法線です。上の面では U は +X、手前（−Z）の面でも U は +X です。
            Texture2D tilted = kit.Track(AR07.TriplanarTextures.TiltedNormals(0.6f));
            Material material = NewMaterial(AR07.TriplanarDebugView.Off);
            material.SetTexture(AR07.AdvancedRendering07Scene.NormalMapId, tilted);
            GameObject panel = Panel(material, Vector3.up);
            Camera camera = FacingCamera(Vector3.up);
            Light light = kit.NewLight(new Vector3(30f, -90f, 0f), false);
            Texture2D fromPositiveX = null, fromNegativeX = null, frontPositive = null, frontNegative = null;
            // 光の来る向きを +X 側と −X 側から、低い角度で当てます。
            yield return kit.Render(camera, captured => fromPositiveX = captured);
            light.transform.rotation = Quaternion.Euler(30f, 90f, 0f);
            yield return kit.Render(camera, captured => fromNegativeX = captured);

            panel.transform.rotation = Quaternion.FromToRotation(Vector3.up, Vector3.back);
            Camera front = FacingCamera(Vector3.back);
            light.transform.rotation = Quaternion.LookRotation(new Vector3(-0.8f, 0f, 0.6f));
            yield return kit.Render(front, captured => frontPositive = captured);
            light.transform.rotation = Quaternion.LookRotation(new Vector3(0.8f, 0f, 0.6f));
            yield return kit.Render(front, captured => frontNegative = captured);

            float topPositive = AdvancedRenderingTestKit.Luminance(Center(fromPositiveX)), topNegative = AdvancedRenderingTestKit.Luminance(Center(fromNegativeX));
            float sidePositive = AdvancedRenderingTestKit.Luminance(Center(frontPositive)), sideNegative = AdvancedRenderingTestKit.Luminance(Center(frontNegative));
            TestContext.Out.WriteLine($"[measure] AR07 tilted normals top: light+X={topPositive:F4} light-X={topNegative:F4} / front: light+X={sidePositive:F4} light-X={sideNegative:F4}");
            Assert.That(topPositive, Is.GreaterThan(topNegative + 0.05f), "上の面の法線は +X へ傾くので、+X 側から当てた光のほうが明るいはずです。");
            Assert.That(sidePositive, Is.GreaterThan(sideNegative + 0.05f), "手前の面の法線も +X へ傾くので、+X 側から当てた光のほうが明るいはずです。");
        }

        [UnityTest] public IEnumerator AR07_影を落として受ける()
        {
            Material material = NewMaterial(AR07.TriplanarDebugView.Off);
            kit.NewPrimitive(PrimitiveType.Plane, material, Vector3.zero, Vector3.one * 0.6f);
            kit.NewPrimitive(PrimitiveType.Cube, material, new Vector3(0f, 1f, 0f), Vector3.one * 0.6f, castShadows: true);
            kit.NewLight(new Vector3(60f, 0f, 0f), true);
            // 光は上から少し奥へ傾いているので、箱の影は箱の奥（+Z）の床に落ちます。カメラは影の真上から見下ろします。
            Vector3 shadow = new Vector3(0f, 0f, 1f / Mathf.Tan(60f * Mathf.Deg2Rad));
            Camera camera = kit.NewCamera(Size, shadow + Vector3.up * 6f, Quaternion.Euler(90f, 0f, 0f), orthographicSize: 2f);
            Texture2D image = null;
            yield return kit.Render(camera, captured => image = captured);

            float inShadow = AdvancedRenderingTestKit.LuminanceAround(image, AdvancedRenderingTestKit.Pixel(camera, shadow), 2);
            float open = AdvancedRenderingTestKit.LuminanceAround(image, AdvancedRenderingTestKit.Pixel(camera, new Vector3(1.5f, 0f, 1.5f)), 2);
            TestContext.Out.WriteLine($"[measure] AR07 shadow in-shadow={inShadow:F4} open={open:F4}");
            Assert.That(inShadow, Is.LessThan(open * 0.5f), "箱の影の所は、光の当たる床より暗いはずです。");
        }
    }
}
