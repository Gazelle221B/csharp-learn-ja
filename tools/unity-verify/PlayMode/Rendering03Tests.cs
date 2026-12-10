using System.Collections;
using System.Collections.Generic;
using NUnit.Framework;
using UnityEditor;
using UnityEngine;
using UnityEngine.Rendering.Universal;
using UnityEngine.TestTools;
using R03 = CSharpLearn.Rendering.CombiningTextures;

namespace UnityVerify
{
    public sealed class Rendering03Tests
    {
        const int Size = 256;
        readonly List<Object> resources = new List<Object>();
        bool previousAsync;

        // 非同期コンパイル中の仮の水色を読まないように、その場でコンパイルさせます。
        [SetUp] public void SetUp()
        {
            previousAsync = ShaderUtil.allowAsyncCompilation;
            ShaderUtil.allowAsyncCompilation = false;
        }

        [TearDown] public void TearDown()
        {
            ShaderUtil.allowAsyncCompilation = previousAsync;
            foreach (var resource in resources)
            {
                if (resource != null) Object.DestroyImmediate(resource);
            }
            resources.Clear();
        }

        // 非アクティブのまま付けると Awake が呼ばれず、ヘルパーだけを使えます。
        R03.Rendering03Scene Helper()
        {
            var host = new GameObject("Rendering 03 helper");
            host.SetActive(false);
            resources.Add(host);
            return host.AddComponent<R03.Rendering03Scene>();
        }

        Camera QuadCamera(Material material)
        {
            // 1×1 の Quad を高さ 1 の正射影カメラで写すと、画像の画素位置がそのまま UV になります。
            var quad = GameObject.CreatePrimitive(PrimitiveType.Quad);
            resources.Add(quad);
            Object.DestroyImmediate(quad.GetComponent<Collider>());
            quad.transform.position = new Vector3(0f, 0f, 0f);
            quad.GetComponent<Renderer>().sharedMaterial = material;

            var camera = new GameObject("Rendering 03 camera").AddComponent<Camera>();
            resources.Add(camera.gameObject);
            camera.transform.position = new Vector3(0f, 0f, -2f);
            camera.orthographic = true;
            camera.orthographicSize = 0.5f;
            camera.clearFlags = CameraClearFlags.SolidColor;
            camera.backgroundColor = Color.black;
            camera.allowHDR = false;
            camera.allowMSAA = false;
            camera.GetUniversalAdditionalCameraData().renderPostProcessing = false;
            var target = new RenderTexture(Size, Size, 24, RenderTextureFormat.ARGB32);
            target.Create();
            resources.Add(target);
            camera.targetTexture = target;
            return camera;
        }

        Texture2D Read(Camera camera)
        {
            var previous = RenderTexture.active;
            var image = new Texture2D(Size, Size, TextureFormat.RGB24, false);
            resources.Add(image);
            RenderTexture.active = camera.targetTexture;
            image.ReadPixels(new Rect(0, 0, Size, Size), 0, 0, false);
            image.Apply();
            RenderTexture.active = previous;
            return image;
        }

        static Color32 At(Texture2D image, float u, float v) =>
            image.GetPixel(Mathf.FloorToInt(u * Size), Mathf.FloorToInt(v * Size));

        static void AssertColor(Color32 actual, Color expected, string message, int tolerance = 5)
        {
            Color32 e = expected;
            Assert.That((int)actual.r, Is.EqualTo((int)e.r).Within(tolerance), $"{message} R 実測 {actual} 期待 {e}");
            Assert.That((int)actual.g, Is.EqualTo((int)e.g).Within(tolerance), $"{message} G 実測 {actual} 期待 {e}");
            Assert.That((int)actual.b, Is.EqualTo((int)e.b).Within(tolerance), $"{message} B 実測 {actual} 期待 {e}");
        }

        static int Sum(Color32 c) => c.r + c.g + c.b;

        static bool IsLinear => QualitySettings.activeColorSpace == ColorSpace.Linear;

        // 色の画像 (sRGB) の値を、シェーダーの中で計算に使う値へ直します。Gamma ではそのままです。
        static Color Shading(Color srgb) => IsLinear ? srgb.linear : srgb;

        // シェーダーが返した値が、画面にどう書かれるかです。Linear では sRGB へ戻されます。
        static Color Written(Color value)
        {
            value = new Color(Mathf.Clamp01(value.r), Mathf.Clamp01(value.g), Mathf.Clamp01(value.b), 1f);
            return IsLinear ? value.gamma : value;
        }

        // シェーダーの unity_ColorSpaceDouble と同じ値です。
        static float ColorSpaceDouble => IsLinear ? 4.59479380f : 2f;

        // 1 色で塗った画像です。linear が true なら色の変換をしないデータ用の画像になります。
        Texture2D Solid(Color32 color, bool linear = false)
        {
            var texture = new Texture2D(4, 4, TextureFormat.RGBA32, false, linear)
                { filterMode = FilterMode.Point, wrapMode = TextureWrapMode.Repeat };
            var pixels = new Color32[16];
            for (int i = 0; i < pixels.Length; i++) pixels[i] = color;
            texture.SetPixels32(pixels);
            texture.Apply(false);
            resources.Add(texture);
            return texture;
        }

        // 横に並べた色の帯の画像です（Point で読むので、帯の中は同じ色です）。
        Texture2D Stripes(Color32[] colors, bool linear = false, FilterMode filter = FilterMode.Point,
            TextureWrapMode wrap = TextureWrapMode.Repeat)
        {
            var texture = new Texture2D(colors.Length, 1, TextureFormat.RGBA32, false, linear)
                { filterMode = filter, wrapMode = wrap };
            texture.SetPixels32(colors);
            texture.Apply(false);
            resources.Add(texture);
            return texture;
        }

        static IEnumerator Frames()
        {
            for (int i = 0; i < 4; i++) yield return null;
        }

        [Test] public void RD03_二つのシェーダーが使えて必要なプロパティを持つ()
        {
            // 結果のログで、どちらの色空間で確かめたかが分かるようにします。
            Debug.Log($"Rendering03 tests color space: {QualitySettings.activeColorSpace}");
            var expected = new Dictionary<string, string[]>
            {
                [R03.Rendering03Scene.DetailShaderName] = new[] { "_Tint", "_MainTex", "_DetailTex" },
                [R03.Rendering03Scene.SplattingShaderName] =
                    new[] { "_MainTex", "_Texture1", "_Texture2", "_Texture3", "_Texture4" },
            };
            foreach (var pair in expected)
            {
                Shader shader = Shader.Find(pair.Key);
                Assert.That(shader, Is.Not.Null, pair.Key);
                Assert.That(shader.isSupported, Is.True, pair.Key);
                Assert.That(ShaderUtil.ShaderHasError(shader), Is.False, pair.Key);
                foreach (string property in pair.Value)
                    Assert.That(shader.FindPropertyIndex(property), Is.GreaterThanOrEqualTo(0), $"{pair.Key} {property}");
                var material = new Material(shader);
                resources.Add(material);
                Assert.That(material.GetTag("RenderPipeline", false), Is.EqualTo("UniversalPipeline"));
                Assert.That(material.FindPass("UniversalForward"), Is.GreaterThanOrEqualTo(0));
            }

            // Splat Map の Tiling は 4 枚の模様に使うので残し、4 枚には [NoScaleOffset] が付いています。
            Shader splatting = Shader.Find(R03.Rendering03Scene.SplattingShaderName);
            int splat = splatting.FindPropertyIndex("_MainTex");
            Assert.That(splatting.GetPropertyFlags(splat) & UnityEngine.Rendering.ShaderPropertyFlags.NoScaleOffset,
                Is.EqualTo(UnityEngine.Rendering.ShaderPropertyFlags.None));
            for (int i = 1; i <= 4; i++)
            {
                int index = splatting.FindPropertyIndex($"_Texture{i}");
                Assert.That(splatting.GetPropertyFlags(index) & UnityEngine.Rendering.ShaderPropertyFlags.NoScaleOffset,
                    Is.EqualTo(UnityEngine.Rendering.ShaderPropertyFlags.NoScaleOffset), $"_Texture{i}");
            }
        }

        [UnityTest] public IEnumerator RD03_細部の画像は中立の灰色で変えず暗い所と明るい所を作る()
        {
            var helper = Helper();
            var mainColor = new Color32(153, 128, 102, 255);
            // 横に 3 本の帯：灰色 128（中立）、暗い 64、明るい 192。
            byte[] values = { 128, 64, 192 };
            Texture2D detail = Stripes(new[]
            {
                new Color32(values[0], values[0], values[0], 255),
                new Color32(values[1], values[1], values[1], 255),
                new Color32(values[2], values[2], values[2], 255),
            });
            Material material = helper.CreateDetailMaterial(Solid(mainColor), detail, Color.white, Vector2.one, Vector2.one);
            resources.Add(material);
            Camera camera = QuadCamera(material);

            Color Expected(Color main, byte value, Color tint)
            {
                float d = Shading(new Color(value / 255f, 0f, 0f)).r * ColorSpaceDouble;
                Color m = Shading(main) * Shading(tint);
                return Written(new Color(m.r * d, m.g * d, m.b * d));
            }

            yield return Frames();
            Texture2D image = Read(camera);
            Color32 neutral = At(image, 1f / 6f, 0.5f);
            Color32 dark = At(image, 0.5f, 0.5f);
            Color32 bright = At(image, 5f / 6f, 0.5f);
            // 0.5 の灰色なら、元の画像の色とほぼ同じです（2 倍相当の数で打ち消されます）。
            AssertColor(neutral, mainColor, "中立の灰色は元の色のまま", 4);
            AssertColor(neutral, Expected(mainColor, values[0], Color.white), "中立の灰色");
            AssertColor(dark, Expected(mainColor, values[1], Color.white), "暗い細部");
            AssertColor(bright, Expected(mainColor, values[2], Color.white), "明るい細部");
            Assert.That(Sum(dark), Is.LessThan(Sum(neutral) - 60), "暗い細部は暗くなる");
            Assert.That(Sum(bright), Is.GreaterThan(Sum(neutral) + 60), "明るい細部は明るくなる");

            // Detail の Tiling を 2 にすると、帯の並びが 2 回繰り返します。Tint は全体に掛かります。
            var tint = new Color(1f, 0.5f, 1f, 1f);
            material.SetTextureScale("_DetailTex", new Vector2(2f, 1f));
            material.SetColor("_Tint", tint);
            yield return Frames();
            image = Read(camera);
            AssertColor(At(image, 0.08f, 0.5f), Expected(mainColor, values[0], tint), "1 回目の灰色");
            AssertColor(At(image, 0.58f, 0.5f), Expected(mainColor, values[0], tint), "2 回目の灰色");
            AssertColor(At(image, 0.25f, 0.5f), Expected(mainColor, values[1], tint), "1 回目の暗い帯");
            AssertColor(At(image, 0.42f, 0.5f), Expected(mainColor, values[2], tint), "1 回目の明るい帯");
            Assert.That((int)At(image, 0.08f, 0.5f).g, Is.LessThan(mainColor.g - 20), "Tint で緑が減る");
        }

        [UnityTest] public IEnumerator RD03_スプラットマップの割合で四枚の画像を塗り分ける()
        {
            var helper = Helper();
            Color32[] colors =
            {
                new Color32(220, 60, 60, 255), new Color32(60, 190, 80, 255),
                new Color32(60, 100, 220, 255), new Color32(230, 210, 60, 255),
            };
            // 2×2 の Splat Map：左下 R、右下 G、左上 B、右上 黒（4 枚目）。データなので linear で作ります。
            var splat = new Texture2D(2, 2, TextureFormat.RGBA32, false, true)
                { filterMode = FilterMode.Point, wrapMode = TextureWrapMode.Clamp };
            splat.SetPixels32(new[]
            {
                new Color32(255, 0, 0, 255), new Color32(0, 255, 0, 255),
                new Color32(0, 0, 255, 255), new Color32(0, 0, 0, 255),
            });
            splat.Apply(false);
            resources.Add(splat);
            // 1 枚目だけ左右で色が違う画像にして、繰り返しの回数を確かめます。
            var altFirst = new Color32(250, 250, 250, 255);
            var tiles = new[]
            {
                Stripes(new[] { colors[0], altFirst }), Solid(colors[1]), Solid(colors[2]), Solid(colors[3]),
            };
            Material material = helper.CreateSplattingMaterial(splat, tiles, Vector2.one);
            resources.Add(material);
            Camera camera = QuadCamera(material);

            yield return Frames();
            Texture2D image = Read(camera);
            // Tiling 1 では、左下の範囲 (u < 0.5) には Texture 1 の左半分だけが写ります。
            AssertColor(At(image, 0.15f, 0.25f), colors[0], "左下は Texture 1");
            AssertColor(At(image, 0.4f, 0.25f), colors[0], "左下は Texture 1 の左半分だけ");
            AssertColor(At(image, 0.75f, 0.25f), colors[1], "右下は Texture 2");
            AssertColor(At(image, 0.25f, 0.75f), colors[2], "左上は Texture 3");
            AssertColor(At(image, 0.75f, 0.75f), colors[3], "右上は Texture 4（1 − R − G − B）");

            // Tiling 4 は 4 枚の模様にだけ効き（0.25 ごとに繰り返す）、Splat Map の区切りは動きません。
            material.SetTextureScale("_MainTex", new Vector2(4f, 1f));
            yield return Frames();
            image = Read(camera);
            AssertColor(At(image, 0.06f, 0.25f), colors[0], "模様の 1 回目の左半分");
            AssertColor(At(image, 0.19f, 0.25f), altFirst, "模様の 1 回目の右半分");
            AssertColor(At(image, 0.31f, 0.25f), colors[0], "模様の 2 回目の左半分");
            AssertColor(At(image, 0.44f, 0.25f), altFirst, "模様の 2 回目の右半分");
            // Splat Map まで繰り返すなら u = 0.6 は R の範囲になりますが、G の範囲のままです。
            AssertColor(At(image, 0.6f, 0.25f), colors[1], "Splat Map は繰り返さず右下は Texture 2 のまま");
            AssertColor(At(image, 0.9f, 0.75f), colors[3], "右上は Texture 4 のまま");

            // 境目の帯：2×1 の Splat Map（左 R、右 G）を Bilinear で読むと、割合がなめらかに変わります。
            var gradient = Stripes(new[] { new Color32(255, 0, 0, 255), new Color32(0, 255, 0, 255) }, true,
                FilterMode.Bilinear, TextureWrapMode.Clamp);
            material.SetTexture("_MainTex", gradient);
            material.SetTextureScale("_MainTex", Vector2.one);
            material.SetTexture("_Texture1", Solid(colors[0]));
            yield return Frames();
            image = Read(camera);
            AssertColor(At(image, 0.1f, 0.5f), colors[0], "左端は Texture 1 だけ");
            AssertColor(At(image, 0.9f, 0.5f), colors[1], "右端は Texture 2 だけ");
            Color first = Shading(colors[0]), second = Shading(colors[1]);
            AssertColor(At(image, 0.5f, 0.5f), Written((first + second) * 0.5f), "中央は半分ずつ", 6);
            Color32 quarter = At(image, 0.375f, 0.5f);
            AssertColor(quarter, Written(first * 0.75f + second * 0.25f), "4 分の 1 の場所", 6);
            int previousRed = 256;
            for (int i = 1; i <= 9; i++)
            {
                int red = At(image, i / 10f, 0.5f).r;
                Assert.That(red, Is.LessThanOrEqualTo(previousRed + 1), $"左から右へ赤が減る {i}");
                previousRed = red;
            }

            // R + G + B = 2 の画素：4 枚目は負にならず 0 で、合計 2 で割って 1 枚目と 2 枚目が半分ずつです。
            material.SetTexture("_MainTex", Solid(new Color32(255, 255, 0, 255), true));
            yield return Frames();
            image = Read(camera);
            AssertColor(At(image, 0.25f, 0.5f), Written((first + second) * 0.5f), "R + G が 1 を超えたら半分ずつ（左）", 6);
            AssertColor(At(image, 0.75f, 0.5f), Written((first + second) * 0.5f), "R + G が 1 を超えたら半分ずつ（右）", 6);
        }

        [UnityTest] public IEnumerator RD03_シーンはモードを切り替え渡された画像を壊さず作った物だけを破棄する()
        {
            var scene = R03.Rendering03Scene.Create(R03.CombineMode.Detail);
            scene.gameObject.SetActive(true);
            yield return null;
            var owned = new List<Object>(scene.OwnedResources);
            // マテリアル 2 つ、元の画像・細部・Splat Map・模様 4 枚の画像 7 枚。
            Assert.That(owned, Has.Count.EqualTo(9));
            Assert.That(scene.FloorRenderer.sharedMaterial, Is.SameAs(scene.DetailMaterial));
            Assert.That(scene.SphereRenderer.sharedMaterial, Is.SameAs(scene.DetailMaterial));

            var detail = (Texture2D)scene.DetailMaterial.GetTexture("_DetailTex");
            var splatMap = (Texture2D)scene.SplattingMaterial.GetTexture("_MainTex");
            Assert.That(detail.mipmapCount, Is.GreaterThan(4));
            Assert.That(splatMap.isDataSRGB, Is.False, "Splat Map は linear で作る");
            Assert.That(detail.isDataSRGB, Is.True, "細部の画像は色として sRGB で作る");
            // 小さいミップマップほど中立の灰色 128 に近づきます。
            Color32[] smallest = detail.GetPixels32(3);
            foreach (Color32 pixel in smallest) Assert.That((int)pixel.r, Is.EqualTo(128).Within(1), "3 段目は灰色");
            Color32[] largest = detail.GetPixels32(0);
            int spread = 0;
            foreach (Color32 pixel in largest) spread = Mathf.Max(spread, Mathf.Abs(pixel.r - 128));
            Assert.That(spread, Is.GreaterThan(60), "0 段目ははっきりした模様");
            int Spread(int mip)
            {
                int result = 0;
                foreach (Color32 pixel in detail.GetPixels32(mip)) result = Mathf.Max(result, Mathf.Abs(pixel.r - 128));
                return result;
            }
            int fadedOn = Spread(2);
            scene.fadeDetailMip = false;
            scene.ApplySettings();
            Assert.That(Spread(2), Is.GreaterThan(fadedOn + 5), "fade を切ると 2 段目の模様が濃く残る");
            Assert.That(Spread(0), Is.EqualTo(spread), "0 段目は fade に関係なく同じ");

            scene.mode = R03.CombineMode.Splatting;
            scene.ApplySettings();
            Assert.That(scene.FloorRenderer.sharedMaterial, Is.SameAs(scene.SplattingMaterial));
            Assert.That(scene.SphereRenderer.sharedMaterial, Is.SameAs(scene.SplattingMaterial));

            // 外から渡した画像は使うだけで、ミップマップも設定も書き換えません。
            var externalDetail = new Texture2D(8, 8, TextureFormat.RGBA32, true)
                { wrapMode = TextureWrapMode.Mirror, filterMode = FilterMode.Point };
            var externalPixels = new Color32[64];
            for (int i = 0; i < externalPixels.Length; i++) externalPixels[i] = new Color32(10, 200, 30, 255);
            externalDetail.SetPixels32(externalPixels);
            externalDetail.Apply(true);
            var externalSplat = new Texture2D(4, 4, TextureFormat.RGBA32, false, true);
            resources.Add(externalDetail);
            resources.Add(externalSplat);
            scene.detailTexture = externalDetail;
            scene.splatMapTexture = externalSplat;
            scene.fadeDetailMip = true;
            scene.ApplySettings();
            Assert.That(scene.DetailMaterial.GetTexture("_DetailTex"), Is.SameAs(externalDetail));
            Assert.That(scene.SplattingMaterial.GetTexture("_MainTex"), Is.SameAs(externalSplat));
            Assert.That(externalDetail.GetPixels32(1)[0], Is.EqualTo(new Color32(10, 200, 30, 255)), "渡された画像は変えない");
            Assert.That(externalDetail.wrapMode, Is.EqualTo(TextureWrapMode.Mirror));

            // 欄を空に戻すと、自作の画像に戻ります。
            scene.detailTexture = null;
            scene.splatMapTexture = null;
            scene.ApplySettings();
            Assert.That(scene.DetailMaterial.GetTexture("_DetailTex"), Is.SameAs(detail));
            Assert.That(scene.SplattingMaterial.GetTexture("_MainTex"), Is.SameAs(splatMap));

            Object.DestroyImmediate(scene.gameObject);
            yield return null;
            foreach (Object resource in owned) Assert.That(resource == null, Is.True, "作った物は破棄される");
            Assert.That(externalDetail != null, Is.True, "渡された画像は残る");
            Assert.That(externalSplat != null, Is.True, "渡された画像は残る");

            // 最初から画像を渡すと、その分の画像は作りません。
            var withTextures = R03.Rendering03Scene.Create(R03.CombineMode.Splatting, detailTexture: externalDetail,
                splatMapTexture: externalSplat);
            resources.Add(withTextures.gameObject);
            yield return null;
            Assert.That(withTextures.OwnedResources, Has.Count.EqualTo(7));
            Assert.That(withTextures.FloorRenderer.sharedMaterial, Is.SameAs(withTextures.SplattingMaterial));
        }
    }
}
