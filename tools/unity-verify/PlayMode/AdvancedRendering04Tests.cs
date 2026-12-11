using System.Collections;
using NUnit.Framework;
using UnityEngine;
using UnityEngine.TestTools;
using AR04 = CSharpLearn.AdvancedRendering.Bloom;

namespace UnityVerify
{
    // Advanced Rendering 第4回（Bloom）のテストです。
    // 黒い背景の真ん中に、決まった明るさで光る正方形を1つ置き、自作の Bloom を掛けた画面の画素を読みます。
    // カメラは遠近のない（正射影の）カメラで、画面 256 画素が 4 目盛りなので、1 目盛りが 64 画素です。正方形は 16 画素四方です。
    public sealed class AdvancedRendering04Tests
    {
        const int Size = 256;
        const int Half = Size / 2;
        // 正方形の右の端の、次の画素の列です（真ん中 128 から 8 画素右）。
        const int EdgeX = Half + 8;
        readonly AdvancedRenderingPostKit post = new AdvancedRenderingPostKit();

        [SetUp] public void SetUp() => post.SetUp();

        [UnityTearDown] public IEnumerator TearDown() => post.TearDown();

        // 正方形（明るさ brightness の白）とカメラ（BloomEffect 付き）を作ります。
        AR04.BloomEffect Build(float brightness, out Camera camera, out GameObject square)
        {
            post.AddFeature<AR04.BloomEffectFeature>();
            camera = post.NewCamera(Size, new Vector3(0f, 0f, -5f), Quaternion.identity, orthographicSize: 2f);
            square = post.NewQuad(post.Kit.Track(AR04.AdvancedRendering04Scene.NewGlowMaterial(Color.white, brightness)), Vector3.zero, Vector2.one * 0.25f);
            var effect = camera.gameObject.AddComponent<AR04.BloomEffect>();
            effect.iterations = 4;
            effect.threshold = 1f;
            effect.softThreshold = 0f;
            effect.intensity = 1f;
            return effect;
        }

        static void SetBrightness(GameObject square, float brightness) =>
            AR04.AdvancedRendering04Scene.SetGlow(square.GetComponent<Renderer>().sharedMaterial, Color.white, brightness);

        // 正方形の右の端から distance 画素だけ離れた所の明るさです（縦は真ん中の5画素の平均）。
        static float GlowAt(Texture2D image, int distance) =>
            AdvancedRenderingTestKit.LuminanceAround(image, new Vector2Int(EdgeX + distance, Half), 2);

        // 正方形とそのまわり 2 画素を除いた、画面全体の明るさの合計です（にじみの総量）。
        static float GlowSum(Texture2D image)
        {
            float sum = 0f;
            for (int y = 0; y < Size; y++)
            {
                for (int x = 0; x < Size; x++)
                {
                    if (Mathf.Abs(x + 0.5f - Half) < 10f && Mathf.Abs(y + 0.5f - Half) < 10f) continue;
                    sum += AdvancedRenderingTestKit.Luminance(image.GetPixel(x, y));
                }
            }
            return sum;
        }

        [UnityTest] public IEnumerator AR04_しきい値より暗い所はにじまない()
        {
            post.SetHdr(true);
            AR04.BloomEffect effect = Build(0.8f, out Camera camera, out _);
            Texture2D off = null, on = null;
            effect.enabled = false;
            yield return post.Kit.Render(camera, image => off = image);
            effect.enabled = true;
            yield return post.Kit.Render(camera, image => on = image);

            float difference = AdvancedRenderingTestKit.MaxDifference(off, on);
            TestContext.Out.WriteLine($"[measure] AR04 below-threshold max-diff={difference:F4} glow4={GlowAt(on, 4):F4}");
            Assert.That(difference, Is.LessThanOrEqualTo(2f / 255f), "明るさ 0.8 は、しきい値 1・やわらかさ 0 では 1 画素もにじまないはずです。");
        }

        [UnityTest] public IEnumerator AR04_強さ0なら元の絵と同じ()
        {
            post.SetHdr(true);
            AR04.BloomEffect effect = Build(4f, out Camera camera, out _);
            effect.intensity = 0f;
            Texture2D off = null, zero = null, one = null;
            effect.enabled = false;
            yield return post.Kit.Render(camera, image => off = image);
            effect.enabled = true;
            yield return post.Kit.Render(camera, image => zero = image);
            effect.intensity = 1f;
            yield return post.Kit.Render(camera, image => one = image);

            float difference = AdvancedRenderingTestKit.MaxDifference(off, zero);
            TestContext.Out.WriteLine($"[measure] AR04 zero-intensity max-diff={difference:F4} glow4 off={GlowAt(off, 4):F4} one={GlowAt(one, 4):F4}");
            Assert.That(difference, Is.LessThanOrEqualTo(2f / 255f), "強さ 0 なら、にじみを 0 倍して足すので、元の絵と同じはずです。");
            Assert.That(GlowAt(one, 4), Is.GreaterThan(GlowAt(off, 4) + 0.05f), "強さ 1 なら、正方形のまわりがにじむはずです。");
        }

        [UnityTest] public IEnumerator AR04_にじみは明るい所から離れるほど弱い()
        {
            post.SetHdr(true);
            Build(4f, out Camera camera, out _);
            Texture2D image = null;
            yield return post.Kit.Render(camera, captured => image = captured);

            int[] distances = { 1, 4, 8, 16, 32 };
            var glow = new float[distances.Length];
            for (int i = 0; i < distances.Length; i++) glow[i] = GlowAt(image, distances[i]);
            TestContext.Out.WriteLine($"[measure] AR04 falloff " + string.Join(" ", System.Array.ConvertAll(distances, d => $"{d}px={GlowAt(image, d):F4}")));
            Assert.That(glow[0], Is.GreaterThan(0.1f), "正方形のすぐ横は、はっきりにじむはずです。");
            for (int i = 1; i < glow.Length; i++)
            {
                Assert.That(glow[i], Is.LessThan(glow[i - 1]), $"{distances[i]} 画素の所は、{distances[i - 1]} 画素の所より暗いはずです。");
            }
        }

        [UnityTest] public IEnumerator AR04_縮める回数が多いほどにじみが遠くまで届く()
        {
            post.SetHdr(true);
            AR04.BloomEffect effect = Build(4f, out Camera camera, out _);
            Texture2D one = null, five = null;
            effect.iterations = 1;
            yield return post.Kit.Render(camera, image => one = image);
            effect.iterations = 5;
            yield return post.Kit.Render(camera, image => five = image);

            TestContext.Out.WriteLine($"[measure] AR04 iterations reach 1: 4px={GlowAt(one, 4):F4} 16px={GlowAt(one, 16):F4} / 5: 4px={GlowAt(five, 4):F4} 16px={GlowAt(five, 16):F4} sum1={GlowSum(one):F1} sum5={GlowSum(five):F1}");
            Assert.That(GlowAt(one, 16), Is.LessThan(2f / 255f), "1回だけ縮めたにじみは、16 画素先まで届かないはずです。");
            Assert.That(GlowAt(five, 16), Is.GreaterThan(0.02f), "5回縮めたにじみは、16 画素先まで届くはずです。");
        }

        [UnityTest] public IEnumerator AR04_やわらかいしきい値はしきい値の手前から少しずつにじませる()
        {
            post.SetHdr(true);
            AR04.BloomEffect effect = Build(0.9f, out Camera camera, out _);
            Texture2D hard = null, soft = null;
            yield return post.Kit.Render(camera, image => hard = image);
            effect.softThreshold = 1f;
            yield return post.Kit.Render(camera, image => soft = image);

            TestContext.Out.WriteLine($"[measure] AR04 soft-knee sum hard={GlowSum(hard):F2} soft={GlowSum(soft):F2} glow4 soft={GlowAt(soft, 4):F4}");
            Assert.That(GlowSum(hard), Is.LessThan(1f), "やわらかさ 0 なら、しきい値の手前の 0.9 はにじまないはずです。");
            Assert.That(GlowSum(soft), Is.GreaterThan(20f), "やわらかさ 1 なら、しきい値の手前の 0.9 も少しにじむはずです。");
        }

        [UnityTest] public IEnumerator AR04_画面全体が同じ明るさならにじみだけの値はしきい値の式と段の数で決まる()
        {
            post.SetHdr(true);
            AR04.BloomEffect effect = Build(1f, out Camera camera, out GameObject square);
            // 画面全体をおおう板にします。どの段の画像も同じ値になるので、にじみだけ（Debug）の値は「残した明るさ × 段の数」です。
            square.transform.localScale = new Vector3(5f, 5f, 1f);
            effect.debug = true;
            var cases = new (float brightness, float soft, int iterations)[]
            {
                (0.9f, 1f, 1), (0.8f, 0.5f, 1), (1.2f, 0.5f, 1), (1.1f, 0f, 1), (1.1f, 0f, 3),
            };
            var report = new System.Text.StringBuilder();
            foreach (var (brightness, soft, iterations) in cases)
            {
                SetBrightness(square, brightness);
                effect.softThreshold = soft;
                effect.iterations = iterations;
                Texture2D image = null;
                yield return post.Kit.Render(camera, captured => image = captured);
                float measured = image.GetPixel(Half, Half).r;
                float expected = iterations * brightness * AR04.BloomEffect.Contribution(brightness, 1f, soft);
                report.Append($" b{brightness}/k{soft}/n{iterations}={measured:F4}(式 {expected:F4})");
                Assert.That(measured, Is.EqualTo(expected).Within(0.01f), $"明るさ {brightness}・やわらかさ {soft}・{iterations} 回");
            }
            TestContext.Out.WriteLine("[measure] AR04 uniform" + report);
        }

        [UnityTest] public IEnumerator AR04_1より明るい色を持てない画像では1で止まりにじまない()
        {
            post.SetHdr(true);
            AR04.BloomEffect effect = Build(4f, out Camera camera, out _);
            Texture2D off = null, ldr = null, hdr = null;
            // 1 までしか持てない ARGB32 の画像に描くカメラでは、途中の色の画像も ARGB32 になります。
            post.UseTarget(camera, RenderTextureFormat.ARGB32);
            effect.enabled = false;
            yield return post.Kit.Render(camera, image => off = image);
            effect.enabled = true;
            yield return post.Kit.Render(camera, image => ldr = image);
            post.UseTarget(camera, RenderTextureFormat.ARGBHalf);
            yield return post.Kit.Render(camera, image => hdr = image);

            float difference = AdvancedRenderingTestKit.MaxDifference(off, ldr);
            TestContext.Out.WriteLine($"[measure] AR04 hdr ldr-diff={difference:F4} glow4 ldr={GlowAt(ldr, 4):F4} hdr={GlowAt(hdr, 4):F4}");
            Assert.That(difference, Is.LessThanOrEqualTo(2f / 255f), "1 までしか持てない画像では、明るさ 4 も 1 で止まり、しきい値 1 を超えないはずです。");
            Assert.That(GlowAt(hdr, 4), Is.GreaterThan(0.1f), "1 より大きい値を持てる画像なら、明るさ 4 がにじむはずです。");
        }
    }
}
