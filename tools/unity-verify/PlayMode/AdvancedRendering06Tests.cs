using System.Collections;
using NUnit.Framework;
using UnityEngine;
using UnityEngine.TestTools;
using AR06 = CSharpLearn.AdvancedRendering.Fxaa;

namespace UnityVerify
{
    // Advanced Rendering 第6回（FXAA）のテストです。
    // 遠近のない（正射影の）カメラで、決まった明るさの板を写し、自作の FXAA を掛けた画面の画素を読みます。
    // 画面 128 画素が 4 目盛りなので、1 目盛りが 32 画素です。画面は 1 までしか持てない ARGB32 の画像です。
    public sealed class AdvancedRendering06Tests
    {
        const int Size = 128;
        readonly AdvancedRenderingPostKit post = new AdvancedRenderingPostKit();

        [SetUp] public void SetUp() => post.SetUp();

        [UnityTearDown] public IEnumerator TearDown() => post.TearDown();

        Camera NewCamera(int size = Size) =>
            post.Kit.NewCamera(size, new Vector3(0f, 0f, -5f), Quaternion.identity, orthographicSize: 2f);

        // 光を受けずに、決まった値で光る板のマテリアルです。_BaseColor は色の値なので、Linear のプロジェクトでは
        // Unity が Gamma から Linear へ変換します。先に逆向きへ変換して、画面にはこの値がそのまま書かれるようにします。
        Material Flat(float r, float g, float b)
        {
            var value = new Vector4(r, g, b, 1f);
            if (QualitySettings.activeColorSpace == ColorSpace.Linear)
            {
                value.x = Mathf.LinearToGammaSpace(value.x);
                value.y = Mathf.LinearToGammaSpace(value.y);
                value.z = Mathf.LinearToGammaSpace(value.z);
            }
            return post.Unlit(value);
        }

        Material Flat(float value) => Flat(value, value, value);

        GameObject Quad(Material material, Vector3 position, Vector2 size, float angle = 0f)
        {
            GameObject quad = post.NewQuad(material, position, size);
            quad.transform.rotation = Quaternion.Euler(0f, 0f, angle);
            return quad;
        }

        AR06.FxaaEffect AddEffect(Camera camera)
        {
            var effect = camera.gameObject.AddComponent<AR06.FxaaEffect>();
            effect.contrastThreshold = 0.0312f;
            effect.relativeThreshold = 0.063f;
            effect.subpixelBlending = 1f;
            return effect;
        }

        static int CountWhite(Texture2D image) => AdvancedRenderingTestKit.CountPixels(image, c => c.r > 0.5f && c.g > 0.5f && c.b > 0.5f);

        // 4 倍の細かさで描いた画像を、4 × 4 画素の平均で縮めます。本当の縁に近い「お手本」です。
        static float[] Downsample(Texture2D large, int factor)
        {
            int size = large.width / factor;
            var result = new float[size * size];
            Color[] pixels = large.GetPixels();
            for (int y = 0; y < size; y++)
            {
                for (int x = 0; x < size; x++)
                {
                    float sum = 0f;
                    for (int j = 0; j < factor; j++)
                    {
                        for (int i = 0; i < factor; i++) sum += pixels[(y * factor + j) * large.width + x * factor + i].r;
                    }
                    result[y * size + x] = sum / (factor * factor);
                }
            }
            return result;
        }

        // お手本との差の平均です（差のない画素も入れた、画面全体の平均）。
        static float ErrorTo(Texture2D image, float[] reference)
        {
            Color[] pixels = image.GetPixels();
            float sum = 0f;
            for (int i = 0; i < pixels.Length; i++) sum += Mathf.Abs(pixels[i].r - reference[i]);
            return sum / pixels.Length;
        }

        [UnityTest] public IEnumerator AR06_単色の面は変わらない()
        {
            post.AddFeature<AR06.FxaaEffectFeature>();
            Camera camera = NewCamera();
            Quad(Flat(0.5f), Vector3.zero, Vector2.one * 5f);
            AR06.FxaaEffect effect = AddEffect(camera);
            Texture2D off = null, on = null;
            effect.enabled = false;
            yield return post.Kit.Render(camera, image => off = image);
            effect.enabled = true;
            yield return post.Kit.Render(camera, image => on = image);

            float difference = AdvancedRenderingTestKit.MaxDifference(off, on);
            TestContext.Out.WriteLine($"[measure] AR06 uniform max-diff={difference:F4} value={on.GetPixel(Size / 2, Size / 2).r:F4}");
            Assert.That(difference, Is.LessThanOrEqualTo(1f / 255f), "明るさの差が 0 の画素は、どれも飛ばすはずです。");
        }

        [UnityTest] public IEnumerator AR06_斜めの縁の段差が減る()
        {
            post.AddFeature<AR06.FxaaEffectFeature>();
            Camera camera = NewCamera();
            Camera large = NewCamera(Size * 4);
            // 黒い背景に、20 度傾けた白い正方形を置きます。
            Quad(Flat(1f), Vector3.zero, Vector2.one * 2.6f, 20f);
            AR06.FxaaEffect effect = AddEffect(camera);
            Texture2D off = null, on = null, reference = null;
            yield return post.Kit.Render(large, image => reference = image);
            effect.enabled = false;
            yield return post.Kit.Render(camera, image => off = image);
            effect.enabled = true;
            yield return post.Kit.Render(camera, image => on = image);

            float[] target = Downsample(reference, 4);
            float before = ErrorTo(off, target), after = ErrorTo(on, target);
            int gray = AdvancedRenderingTestKit.CountPixels(on, c => c.r > 0.1f && c.r < 0.9f);
            int grayBefore = AdvancedRenderingTestKit.CountPixels(off, c => c.r > 0.1f && c.r < 0.9f);
            TestContext.Out.WriteLine($"[measure] AR06 slanted error off={before:F5} on={after:F5} ratio={after / before:F3} gray-pixels off={grayBefore} on={gray}");
            Assert.That(after, Is.LessThan(before * 0.8f), "FXAA を掛けた縁は、4 倍の細かさで描いて縮めたお手本に近づくはずです。");
            Assert.That(gray, Is.GreaterThan(grayBefore + 100), "縁に、白と黒の間の明るさの画素が増えるはずです。");
        }

        [UnityTest] public IEnumerator AR06_しきい値を上げると処理される画素が減る()
        {
            post.AddFeature<AR06.FxaaEffectFeature>();
            Camera camera = NewCamera();
            // 明るさ 0.5 の背景に、差 0.05 の正方形（左）と差 0.3 の正方形（右）を置きます。
            Quad(Flat(0.5f), new Vector3(0f, 0f, 0.5f), Vector2.one * 5f);
            Quad(Flat(0.55f), new Vector3(-1f, 0f, 0f), Vector2.one * 1.2f);
            Quad(Flat(0.8f), new Vector3(1f, 0f, 0f), Vector2.one * 1.2f);
            AR06.FxaaEffect effect = AddEffect(camera);
            effect.debugView = AR06.FxaaDebugView.Contrast;
            Texture2D low = null, high = null;
            yield return post.Kit.Render(camera, image => low = image);
            effect.contrastThreshold = 0.0833f;
            yield return post.Kit.Render(camera, image => high = image);

            int lowLeft = CountWhiteIn(low, 0, Size / 2), lowRight = CountWhiteIn(low, Size / 2, Size);
            int highLeft = CountWhiteIn(high, 0, Size / 2), highRight = CountWhiteIn(high, Size / 2, Size);
            TestContext.Out.WriteLine($"[measure] AR06 threshold 0.0312: left={lowLeft} right={lowRight} / 0.0833: left={highLeft} right={highRight}" +
                $" threshold(0.55)={AR06.FxaaEffect.Threshold(0.55f, 0.0312f, 0.063f):F4}");
            Assert.That(lowLeft, Is.GreaterThan(50), "しきい値 0.0312 なら、差 0.05 の縁も処理するはずです。");
            Assert.That(highLeft, Is.EqualTo(0), "しきい値 0.0833 なら、差 0.05 の縁は飛ばすはずです。");
            Assert.That(highRight, Is.EqualTo(lowRight), "差 0.3 の縁は、どちらのしきい値でも処理するはずです。");
        }

        static int CountWhiteIn(Texture2D image, int x0, int x1)
        {
            int count = 0;
            for (int y = 0; y < image.height; y++)
            {
                for (int x = x0; x < x1; x++)
                {
                    if (image.GetPixel(x, y).r > 0.5f) count++;
                }
            }
            return count;
        }

        [UnityTest] public IEnumerator AR06_subpixel0は細い線を残し1はぼかす()
        {
            post.AddFeature<AR06.FxaaEffectFeature>();
            Camera camera = NewCamera();
            // 1 画素の幅（1 / 32 目盛り）の白い縦線です。画素の列にちょうど重なるように置きます。
            Quad(Flat(1f), new Vector3(1f / 64f, 0f, 0f), new Vector2(1f / 32f, 3f));
            AR06.FxaaEffect effect = AddEffect(camera);
            Texture2D off = null, zero = null, one = null;
            effect.enabled = false;
            yield return post.Kit.Render(camera, image => off = image);
            effect.enabled = true;
            effect.subpixelBlending = 0f;
            yield return post.Kit.Render(camera, image => zero = image);
            effect.subpixelBlending = 1f;
            yield return post.Kit.Render(camera, image => one = image);

            int line = Size / 2;
            float lineOff = off.GetPixel(line, Size / 2).r, lineZero = zero.GetPixel(line, Size / 2).r, lineOne = one.GetPixel(line, Size / 2).r;
            float expected = 1f - AR06.FxaaEffect.PixelBlendFactor(1f, 1f, 0f, 1f, 0f, 0f, 0f, 0f, 0f, 1f);
            TestContext.Out.WriteLine($"[measure] AR06 subpixel line off={lineOff:F4} sub0={lineZero:F4} sub1={lineOne:F4} (式 {expected:F4}) right sub1={one.GetPixel(line + 1, Size / 2).r:F4}");
            Assert.That(lineOff, Is.GreaterThan(0.99f), "線は、画素の列にちょうど重なっているはずです。");
            Assert.That(lineZero, Is.GreaterThan(0.99f), "subpixel 0 では、まっすぐな線は混ぜないはずです（端までの量は 0）。");
            Assert.That(lineOne, Is.EqualTo(expected).Within(0.02f), "subpixel 1 では、近所の平均から求めた量だけ、隣の黒と混ざるはずです。");
        }

        [UnityTest] public IEnumerator AR06_横の縁は上下に縦の縁は左右に混ぜる()
        {
            post.AddFeature<AR06.FxaaEffectFeature>();
            Camera camera = NewCamera();
            // 黒い背景に、白い正方形（1.25 目盛り ＝ 40 画素）を置きます。
            Quad(Flat(1f), Vector3.zero, Vector2.one * 1.25f);
            AR06.FxaaEffect effect = AddEffect(camera);
            effect.debugView = AR06.FxaaDebugView.Direction;
            Texture2D image = null;
            yield return post.Kit.Render(camera, captured => image = captured);

            static bool Orange(Color c) => c.r > 0.8f && c.g > 0.4f && c.g < 0.7f && c.b < 0.3f;
            static bool Cyan(Color c) => c.r < 0.3f && c.g > 0.6f && c.b > 0.8f;
            int columnOrange = 0, columnCyan = 0, rowOrange = 0, rowCyan = 0;
            for (int i = 0; i < Size; i++)
            {
                // 真ん中の列は、上と下の横の縁だけを通ります。真ん中の行は、左と右の縦の縁だけを通ります。
                Color column = image.GetPixel(Size / 2, i), row = image.GetPixel(i, Size / 2);
                if (Orange(column)) columnOrange++;
                if (Cyan(column)) columnCyan++;
                if (Orange(row)) rowOrange++;
                if (Cyan(row)) rowCyan++;
            }
            TestContext.Out.WriteLine($"[measure] AR06 direction column orange={columnOrange} cyan={columnCyan} / row orange={rowOrange} cyan={rowCyan}");
            Assert.That(columnOrange, Is.GreaterThanOrEqualTo(4), "上と下の縁は、横の縁（橙）と判定されるはずです。");
            Assert.That(columnCyan, Is.EqualTo(0));
            Assert.That(rowCyan, Is.GreaterThanOrEqualTo(4), "左と右の縁は、縦の縁（水色）と判定されるはずです。");
            Assert.That(rowOrange, Is.EqualTo(0));
        }

        [UnityTest] public IEnumerator AR06_緑で明るさを読むと緑のない縁を見逃す()
        {
            post.AddFeature<AR06.FxaaEffectFeature>();
            Camera camera = NewCamera();
            // 黒い背景に、真っ赤な正方形を置きます。明るさは 0.2126 ですが、緑は 0 です。
            Quad(Flat(1f, 0f, 0f), Vector3.zero, Vector2.one * 1.25f);
            AR06.FxaaEffect effect = AddEffect(camera);
            effect.debugView = AR06.FxaaDebugView.Contrast;
            Texture2D calculated = null, green = null;
            yield return post.Kit.Render(camera, image => calculated = image);
            effect.luminanceSource = AR06.LuminanceMode.Green;
            yield return post.Kit.Render(camera, image => green = image);

            TestContext.Out.WriteLine($"[measure] AR06 luminance source calculate={CountWhite(calculated)} green={CountWhite(green)}");
            Assert.That(CountWhite(calculated), Is.GreaterThan(100), "明るさを計算すれば、赤と黒の縁を処理するはずです。");
            Assert.That(CountWhite(green), Is.EqualTo(0), "緑だけで読むと、赤と黒の縁の差は 0 なので、処理しないはずです。");
        }

        [UnityTest] public IEnumerator AR06_Gammaで混ぜるとLinearのプロジェクトでは縁の途中が暗くなる()
        {
            post.AddFeature<AR06.FxaaEffectFeature>();
            Camera camera = NewCamera();
            Quad(Flat(1f), Vector3.zero, Vector2.one * 2.6f, 20f);
            AR06.FxaaEffect effect = AddEffect(camera);
            Texture2D linearBlend = null, gammaBlend = null;
            yield return post.Kit.Render(camera, image => linearBlend = image);
            effect.gammaBlending = true;
            yield return post.Kit.Render(camera, image => gammaBlend = image);

            // 同じ画素どうしで比べます。Linear で混ぜたとき白と黒の間（0.02〜0.98）になった画素で、Gamma で混ぜた値との差の平均を求めます。
            float change = MeanChangeOnGray(linearBlend, gammaBlend);
            bool linear = QualitySettings.activeColorSpace == ColorSpace.Linear;
            TestContext.Out.WriteLine($"[measure] AR06 gamma-blending space={QualitySettings.activeColorSpace} mean(gamma - linear) on gray={change:F4} max-diff={AdvancedRenderingTestKit.MaxDifference(linearBlend, gammaBlend):F4}");
            if (linear)
            {
                Assert.That(change, Is.LessThan(-0.05f), "Gamma の目盛りで混ぜてから Linear へ戻すと、白と黒の間の値は小さくなるはずです。");
            }
            else
            {
                Assert.That(AdvancedRenderingTestKit.MaxDifference(linearBlend, gammaBlend), Is.LessThanOrEqualTo(1f / 255f),
                    "Gamma のプロジェクトでは、色はもともと Gamma の目盛りなので、変わらないはずです。");
            }
        }

        // reference で縁の途中（0.02〜0.98）になった画素について、other − reference の平均です。
        static float MeanChangeOnGray(Texture2D reference, Texture2D other)
        {
            Color[] a = reference.GetPixels(), b = other.GetPixels();
            float sum = 0f;
            int count = 0;
            for (int i = 0; i < a.Length; i++)
            {
                if (a[i].r <= 0.02f || a[i].r >= 0.98f) continue;
                sum += b[i].r - a[i].r;
                count++;
            }
            return count == 0 ? 0f : sum / count;
        }
    }
}
