using System.Collections;
using NUnit.Framework;
using UnityEngine;
using UnityEngine.TestTools;
using AR05 = CSharpLearn.AdvancedRendering.DepthOfField;

namespace UnityVerify
{
    // Advanced Rendering 第5回（Depth of Field）のテストです。
    // カメラは原点から +Z を見る、遠近のあるカメラ（縦の画角 40°）です。奥行き d の所では、画面の高さが 2 × d × tan 20° になります。
    // ピントの距離 6・範囲 3・ボケの大きさ 4 から始め、光を受けない板（Unlit）を置いて、画面の画素を読みます。
    public sealed class AdvancedRendering05Tests
    {
        const int Size = 256;
        const int Half = Size / 2;
        const float FieldOfView = 40f;
        readonly AdvancedRenderingPostKit post = new AdvancedRenderingPostKit();

        [SetUp] public void SetUp() => post.SetUp();

        [UnityTearDown] public IEnumerator TearDown() => post.TearDown();

        // 奥行き d の所で、画面の高さ（＝幅）の何倍かの長さです。
        static float ScreenSpan(float depth, float fraction) => 2f * depth * Mathf.Tan(FieldOfView * 0.5f * Mathf.Deg2Rad) * fraction;

        AR05.DepthOfFieldEffect Build(out Camera camera)
        {
            post.AddFeature<AR05.DepthOfFieldEffectFeature>();
            camera = post.NewCamera(Size, Vector3.zero, Quaternion.identity, FieldOfView);
            var effect = camera.gameObject.AddComponent<AR05.DepthOfFieldEffect>();
            effect.focusDistance = 6f;
            effect.focusRange = 3f;
            effect.bokehRadius = 4f;
            effect.kernel = AR05.BokehKernelSize.Medium;
            return effect;
        }

        // 画面の真ん中に、縦じまの板を画面の半分の大きさ（128 画素四方、しま1本 8 画素）で置きます。
        GameObject StripedBoard()
        {
            Material material = post.Unlit(Vector4.one, post.Stripes(64, 4));
            return post.NewQuad(material, Vector3.zero, Vector2.one);
        }

        static void PlaceBoard(GameObject board, float depth)
        {
            board.transform.position = new Vector3(0f, 0f, depth);
            float span = ScreenSpan(depth, 0.5f);
            board.transform.localScale = new Vector3(span, span, 1f);
        }

        // しま模様のくっきりさ（真ん中 64 画素四方の明るさのばらつき）です。くっきりなら 0.5 くらい、ぼけるほど 0 に近づきます。
        static float Sharpness(Texture2D image) => AdvancedRenderingPostKit.Stats(image, Half - 32, Half - 32, Half + 32, Half + 32).deviation;

        [UnityTest] public IEnumerator AR05_ピントの距離の物はほとんどぼけない()
        {
            AR05.DepthOfFieldEffect effect = Build(out Camera camera);
            GameObject board = StripedBoard();
            PlaceBoard(board, 6f);
            Texture2D off = null, on = null, apart = null;
            effect.enabled = false;
            yield return post.Kit.Render(camera, image => off = image);
            effect.enabled = true;
            yield return post.Kit.Render(camera, image => on = image);
            PlaceBoard(board, 6.75f);
            yield return post.Kit.Render(camera, image => apart = image);

            float difference = AdvancedRenderingTestKit.MeanDifference(off, on);
            TestContext.Out.WriteLine($"[measure] AR05 in-focus mean-diff={difference:F4} sharpness off={Sharpness(off):F4} on={Sharpness(on):F4} at6.75={Sharpness(apart):F4}");
            Assert.That(Sharpness(off), Is.GreaterThan(0.45f), "しま模様は、くっきり描けているはずです。");
            // CoC は 0 ですが、手前のぼけの重みに真ん中の点（距離 0）が 1 だけ入るので、ぼかした絵が π ÷ 22 ≈ 0.14 だけ混ざります（原文と同じ）。
            Assert.That(Sharpness(on), Is.GreaterThan(Sharpness(off) * 0.9f), "ピントの距離ちょうどの板は、ほとんどぼけないはずです。");
            Assert.That(Sharpness(apart), Is.LessThan(Sharpness(on) * 0.6f), "ピントから 0.75 離れると、はっきりぼけるはずです。");
        }

        [UnityTest] public IEnumerator AR05_ピントから離れるほどぼける()
        {
            AR05.DepthOfFieldEffect effect = Build(out Camera camera);
            GameObject board = StripedBoard();
            float[] depths = { 6f, 6.75f, 7.5f, 9f };
            var sharpness = new float[depths.Length];
            for (int i = 0; i < depths.Length; i++)
            {
                PlaceBoard(board, depths[i]);
                Texture2D image = null;
                yield return post.Kit.Render(camera, captured => image = captured);
                sharpness[i] = Sharpness(image);
            }
            PlaceBoard(board, 4.5f);
            Texture2D near = null;
            yield return post.Kit.Render(camera, captured => near = captured);

            TestContext.Out.WriteLine($"[measure] AR05 sharpness " + string.Join(" ", System.Linq.Enumerable.Select(System.Linq.Enumerable.Range(0, depths.Length), i => $"{depths[i]}={sharpness[i]:F4}")) + $" near4.5={Sharpness(near):F4}");
            for (int i = 1; i < depths.Length; i++)
            {
                Assert.That(sharpness[i], Is.LessThan(sharpness[i - 1] - 0.02f), $"奥行き {depths[i]} の板は、{depths[i - 1]} の板よりぼけるはずです。");
            }
            Assert.That(Sharpness(near), Is.LessThan(sharpness[0] - 0.1f), "ピントより手前（奥行き 4.5）の板も、ぼけるはずです。");
        }

        [UnityTest] public IEnumerator AR05_CoCは奥行きとピントの距離と範囲で決まる()
        {
            AR05.DepthOfFieldEffect effect = Build(out Camera camera);
            effect.showCoC = true;
            // 画面全体をおおう灰色の板です。奥行きを変えて、真ん中の画素の CoC の色を読みます。
            GameObject wall = post.NewQuad(post.Unlit(new Vector4(0.3f, 0.3f, 0.3f, 1f)), Vector3.zero, Vector2.one);
            float[] depths = { 6f, 7.5f, 4.5f, 12f };
            var colors = new Color[depths.Length];
            for (int i = 0; i < depths.Length; i++)
            {
                wall.transform.position = new Vector3(0f, 0f, depths[i]);
                float span = ScreenSpan(depths[i], 1.2f);
                wall.transform.localScale = new Vector3(span, span, 1f);
                Texture2D image = null;
                yield return post.Kit.Render(camera, captured => image = captured);
                colors[i] = image.GetPixel(Half, Half);
            }
            TestContext.Out.WriteLine($"[measure] AR05 coc " + string.Join(" ", System.Linq.Enumerable.Select(System.Linq.Enumerable.Range(0, depths.Length), i => $"{depths[i]}=({colors[i].r:F3},{colors[i].g:F3})")));
            // 奥行き 6 は (6 − 6) ÷ 3 = 0、7.5 は 0.5（白っぽい灰色）、4.5 は −0.5（赤）、12 は 2 を 1 に止めて 1（白）です。
            Assert.That(colors[0].r, Is.LessThan(0.02f));
            Assert.That(colors[1].r, Is.EqualTo(0.5f).Within(0.02f));
            Assert.That(colors[1].g, Is.EqualTo(0.5f).Within(0.02f));
            Assert.That(colors[2].r, Is.EqualTo(0.5f).Within(0.02f));
            Assert.That(colors[2].g, Is.LessThan(0.02f), "手前は赤だけで表します。");
            Assert.That(colors[3].g, Is.EqualTo(1f).Within(0.02f));
            Assert.That(AR05.DepthOfFieldEffect.CircleOfConfusion(12f, 6f, 3f, 4f), Is.EqualTo(4f));
        }

        [UnityTest] public IEnumerator AR05_ボケの大きさで広がりが変わる()
        {
            AR05.DepthOfFieldEffect effect = Build(out Camera camera);
            // 奥行き 15（CoC は 1 に止まる）に、画面で約 6 画素四方の白い点を置きます。背景は黒です。
            post.NewQuad(post.Unlit(Vector4.one), new Vector3(0f, 0f, 15f), Vector2.one * ScreenSpan(15f, 6f / Size));
            var reach = new int[3];
            var counts = new int[3];
            float[] radii = { 1f, 2f, 8f };
            for (int i = 0; i < radii.Length; i++)
            {
                effect.bokehRadius = radii[i];
                Texture2D image = null;
                yield return post.Kit.Render(camera, captured => image = captured);
                counts[i] = AdvancedRenderingTestKit.CountPixels(image, c => AdvancedRenderingTestKit.Luminance(c) > 0.01f);
                reach[i] = Reach(image);
            }
            TestContext.Out.WriteLine($"[measure] AR05 bokeh reach radius1={reach[0]} radius2={reach[1]} radius8={reach[2]} lit-pixels {counts[0]} {counts[1]} {counts[2]}");
            Assert.That(reach[1], Is.GreaterThan(reach[0]), "ボケの大きさ 2 は、1 より遠くまで広がるはずです。");
            // ボケの大きさは半分の大きさの画像の画素で数えるので、元の画面では 2 倍の画素です。2 から 8 へは、半径が 12 画素ほど増えるはずです。
            Assert.That(reach[2], Is.GreaterThan(reach[1] + 8), "ボケの大きさ 8 は、2 よりずっと遠くまで広がるはずです。");
            Assert.That(counts[2], Is.GreaterThan(counts[1] * 2), "ボケの大きさ 8 は、2 より広い面積に広がるはずです。");
        }

        // 真ん中の行で、明るさが 0.01 を超える画素が、真ん中の列から右へ何画素先まで続くかです。
        static int Reach(Texture2D image)
        {
            int reach = 0;
            for (int x = Half; x < Size; x++)
            {
                if (AdvancedRenderingTestKit.Luminance(image.GetPixel(x, Half)) > 0.01f) reach = x - Half;
            }
            return reach;
        }

        // 画面の左半分だけをおおう板を、奥行き depth に置きます。右の端が画面の真ん中（128 画素目の左）にそろいます。
        GameObject LeftHalf(Vector4 color, float depth)
        {
            float width = ScreenSpan(depth, 1f);
            return post.NewQuad(post.Unlit(color), new Vector3(-width * 0.5f, 0f, depth), new Vector2(width, width));
        }

        GameObject RightHalf(Vector4 color, float depth)
        {
            float width = ScreenSpan(depth, 1f);
            return post.NewQuad(post.Unlit(color), new Vector3(width * 0.5f, 0f, depth), new Vector2(width, width));
        }

        // 真ん中の列から dx 画素の所の、縦 9 画素の明るさの平均です。
        static float Column(Texture2D image, int dx) => AdvancedRenderingTestKit.LuminanceAround(image, new Vector2Int(Half + dx, Half), 4);

        [UnityTest] public IEnumerator AR05_手前のぼけは輪郭を越えて広がり奥のぼけは手前のくっきりした物に重ならない()
        {
            AR05.DepthOfFieldEffect effect = Build(out Camera camera);
            var white = new Vector4(1f, 1f, 1f, 1f);
            var gray = new Vector4(0.1f, 0.1f, 0.1f, 1f);

            // 1つ目：ピントの距離 6 に画面全体の暗い壁、その手前（奥行き 3、CoC −4）の左半分に白い板。
            GameObject wall = RightHalf(gray, 6f);
            wall.transform.position = new Vector3(0f, 0f, 6f);
            wall.transform.localScale = new Vector3(ScreenSpan(6f, 1.2f), ScreenSpan(6f, 1.2f), 1f);
            GameObject front = LeftHalf(white, 3f);
            Texture2D frontOff = null, frontOn = null;
            effect.enabled = false;
            yield return post.Kit.Render(camera, image => frontOff = image);
            effect.enabled = true;
            yield return post.Kit.Render(camera, image => frontOn = image);
            Object.Destroy(front);
            Object.Destroy(wall);

            // 2つ目：奥（奥行き 12、CoC +4）の左半分に白い板、ピントの距離 6 の右半分に暗い壁。
            LeftHalf(white, 12f);
            RightHalf(gray, 6f);
            Texture2D backOff = null, backOn = null;
            effect.enabled = false;
            yield return post.Kit.Render(camera, image => backOff = image);
            effect.enabled = true;
            yield return post.Kit.Render(camera, image => backOn = image);

            TestContext.Out.WriteLine($"[measure] AR05 edges front: wall+4px off={Column(frontOff, 4):F4} on={Column(frontOn, 4):F4} +8px on={Column(frontOn, 8):F4}"
                + $" / back: wall+4px off={Column(backOff, 4):F4} on={Column(backOn, 4):F4} white-4px on={Column(backOn, -4):F4}");
            Assert.That(Column(frontOn, 4), Is.GreaterThan(Column(frontOff, 4) + 0.1f),
                "手前の白い板のぼけは、輪郭を越えて、ピントの合った壁の上まで広がるはずです。");
            Assert.That(Column(backOn, 4), Is.EqualTo(Column(backOff, 4)).Within(0.03f),
                "奥の白い板のぼけは、手前のピントの合った壁の上には広がらないはずです。");
        }
    }
}
