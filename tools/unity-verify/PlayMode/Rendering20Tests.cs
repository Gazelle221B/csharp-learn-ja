using System.Collections;
using System.Collections.Generic;
using NUnit.Framework;
using UnityEditor;
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.Rendering.Universal;
using UnityEngine.TestTools;
using R20 = CSharpLearn.Rendering.Parallax;
using R20Editor = CSharpLearn.Rendering.Parallax.Editor;

namespace UnityVerify
{
    // 第20回（視差）のテストです。
    // 多くのテストは、発光の画像に「UV そのもの」（R = u、G = v）を入れて描き、画面の色から、各画素がどの UV を読んだかを読み取ります。
    // 色は黒・光なし・映り込みなしにするので、画面の色は発光の色、つまり読んだ UV だけになります。
    public sealed class Rendering20Tests
    {
        const int Size = 256;
        const float QuadSize = 4f;

        readonly List<Object> resources = new List<Object>();
        bool previousAsync;
        bool previousFog;

        [SetUp] public void SetUp()
        {
            previousAsync = ShaderUtil.allowAsyncCompilation;
            ShaderUtil.allowAsyncCompilation = false;
            previousFog = RenderSettings.fog;
            RenderSettings.fog = false;
        }

        [UnityTearDown] public IEnumerator TearDown()
        {
            foreach (var resource in resources)
            {
                if (resource != null) Object.Destroy(resource);
            }
            resources.Clear();
            yield return null;
            RenderSettings.fog = previousFog;
            ShaderUtil.allowAsyncCompilation = previousAsync;
        }

        T Track<T>(T resource) where T : Object
        {
            resources.Add(resource);
            return resource;
        }

        static Shader MyShader => Shader.Find(R20.Rendering20Scene.ShaderName);

        static bool HasKeyword(Shader shader, string keyword) => System.Array.IndexOf(shader.keywordSpace.keywordNames, keyword) >= 0;

        // R = u、G = v の画像です。画素の真ん中で (x + 0.5) / 256 なので、間を直線で混ぜて読むと、ちょうど UV の値になります。
        // 8 ビットだと 1 / 255 ごとの段になるので、小数のまま持てる形式で作ります。
        Texture2D UvTexture()
        {
            var texture = Track(new Texture2D(Size, Size, TextureFormat.RGBAFloat, false, true)
            {
                name = "UV",
                wrapMode = TextureWrapMode.Clamp,
                filterMode = FilterMode.Bilinear,
            });
            var pixels = new Color[Size * Size];
            for (int y = 0; y < Size; y++)
            {
                for (int x = 0; x < Size; x++) pixels[y * Size + x] = new Color((x + 0.5f) / Size, (y + 0.5f) / Size, 0f, 1f);
            }
            texture.SetPixels(pixels);
            texture.Apply(false);
            return texture;
        }

        // どこも同じ高さの画像です。
        Texture2D FlatHeights(float height) =>
            Track(R20.Rendering20Scene.CreateHeightTexture(16, (x, y) => height, "Flat heights", false));

        Texture2D TileHeights() =>
            Track(R20.Rendering20Scene.CreateHeightTexture(R20.Rendering20Scene.TextureSize, R20.Rendering20Scene.TileHeight, "Tile heights", true));

        // 画面の色が「読んだ UV」になる、自分のシェーダーのマテリアルです。heights が null なら視差なしです。
        Material UvMaterial(Texture2D uv, Texture2D heights, float strength = 0f,
            R20.ParallaxMethod method = R20.ParallaxMethod.Offset, float bias = 0.42f, int steps = 10)
        {
            Material material = Track(R20.Rendering20Scene.NewMaterial(MyShader, "Rendering 20 UV"));
            material.SetColor("_Tint", Color.black);
            material.SetFloat("_Smoothness", 0f);
            R20.ParallaxKeywords.SetKeyword(material, "_REFLECTIONS_URP", false);
            R20.ParallaxKeywords.SetKeyword(material, "_REFLECTIONS_OFF", true);
            material.SetFloat("_Reflections", 2f);
            R20.ParallaxKeywords.SetTexture(material, "_EmissionMap", uv);
            material.SetColor("_EmissionColor", Color.white);
            R20.ParallaxKeywords.SetTexture(material, "_ParallaxMap", heights);
            material.SetFloat(R20.Rendering20Scene.ParallaxStrengthId, strength);
            material.SetFloat(R20.Rendering20Scene.ParallaxBiasId, bias);
            material.SetFloat(R20.Rendering20Scene.ParallaxStepsId, steps);
            R20.ParallaxKeywords.SetParallaxMethod(material, method);
            return material;
        }

        // 同じことを URP の Lit でします。色は黒、なめらかさ 0、ハイライトと映り込みはなし、発光に UV の画像です。
        Material UrpUvMaterial(Texture2D uv, Texture2D heights, float strength)
        {
            Material material = Track(new Material(Shader.Find(R20.Rendering20Scene.UrpLitShaderName)) { name = "URP Lit UV" });
            material.SetColor(R20.Rendering20Scene.BaseColorId, Color.black);
            material.SetTexture(R20.Rendering20Scene.BaseMapId, Texture2D.whiteTexture);
            material.SetFloat("_Smoothness", 0f);
            material.SetFloat("_Metallic", 0f);
            material.SetFloat("_SpecularHighlights", 0f);
            material.SetFloat("_EnvironmentReflections", 0f);
            material.EnableKeyword("_SPECULARHIGHLIGHTS_OFF");
            material.EnableKeyword("_ENVIRONMENTREFLECTIONS_OFF");
            material.EnableKeyword("_EMISSION");
            material.SetTexture("_EmissionMap", uv);
            material.SetColor("_EmissionColor", Color.white);
            material.EnableKeyword("_PARALLAXMAP");
            material.SetTexture(R20.Rendering20Scene.ParallaxMapId, heights);
            material.SetFloat(R20.Rendering20Scene.UrpParallaxId, strength);
            return material;
        }

        // 原点に、−Z を向いた 4 × 4 の板を置きます。U は +X、V は +Y の向きに増えます。
        Renderer NewQuad(Material material)
        {
            GameObject quad = Track(GameObject.CreatePrimitive(PrimitiveType.Quad));
            quad.transform.localScale = new Vector3(QuadSize, QuadSize, 1f);
            var quadRenderer = quad.GetComponent<Renderer>();
            quadRenderer.sharedMaterial = material;
            quadRenderer.shadowCastingMode = ShadowCastingMode.Off;
            return quadRenderer;
        }

        Camera NewCamera(Vector3 position)
        {
            var camera = Track(new GameObject("Rendering 20 camera")).AddComponent<Camera>();
            camera.transform.position = position;
            camera.transform.LookAt(Vector3.zero);
            camera.fieldOfView = 60f;
            camera.nearClipPlane = 0.05f;
            camera.farClipPlane = 40f;
            camera.clearFlags = CameraClearFlags.SolidColor;
            camera.backgroundColor = Color.black;
            camera.allowHDR = false;
            camera.allowMSAA = false;
            camera.GetUniversalAdditionalCameraData().renderPostProcessing = false;
            // 色の空間の変換をしない画面に描き、シェーダーが出した値をそのまま読みます（Gamma でも Linear でも同じ値）。
            var target = Track(new RenderTexture(Size, Size, 24, RenderTextureFormat.ARGB32, RenderTextureReadWrite.Linear));
            target.Create();
            camera.targetTexture = target;
            camera.enabled = false;
            return camera;
        }

        IEnumerator Render(Camera camera, System.Action<Texture2D> done)
        {
            for (int i = 0; i < 3; i++) yield return null;
            // そのマテリアルのキーワードの組み合わせ（シェーダーの版）を初めて使う描画は、正しい色にならないことがありました
            // （テストで、前の版の色や、UV の片方が 0 の色が出ました）。1回描いてから、もう1回描いた画面を読みます。
            camera.Render();
            yield return null;
            camera.Render();
            var previous = RenderTexture.active;
            var image = Track(new Texture2D(Size, Size, TextureFormat.RGBA32, false, true));
            RenderTexture.active = camera.targetTexture;
            image.ReadPixels(new Rect(0, 0, Size, Size), 0, 0, false);
            image.Apply();
            RenderTexture.active = previous;
            done(image);
        }

        // 板を material で描いた画面です。
        IEnumerator RenderQuad(Camera camera, Renderer quad, Material material, System.Action<Texture2D> done)
        {
            quad.sharedMaterial = material;
            yield return Render(camera, done);
        }

        // 画面の点のまわり (2 × half + 1) 四方の、読んだ UV の平均です。
        static Vector2 UvAround(Texture2D image, Vector2 pixel, int half)
        {
            Vector2 sum = Vector2.zero;
            int count = 0;
            for (int y = (int)pixel.y - half; y <= (int)pixel.y + half; y++)
            {
                for (int x = (int)pixel.x - half; x <= (int)pixel.x + half; x++)
                {
                    Color c = image.GetPixel(x, y);
                    sum += new Vector2(c.r, c.g);
                    count++;
                }
            }
            return sum / count;
        }

        // 画面の真ん中の window × window 画素で、2枚の画面が読んだ UV の差の平均です。
        static float MeanUvDifference(Texture2D a, Texture2D b, int window)
        {
            int start = (Size - window) / 2;
            float sum = 0f;
            for (int y = start; y < start + window; y++)
            {
                for (int x = start; x < start + window; x++)
                {
                    Color ca = a.GetPixel(x, y), cb = b.GetPixel(x, y);
                    sum += Mathf.Abs(ca.r - cb.r) + Mathf.Abs(ca.g - cb.g);
                }
            }
            return sum / (window * window * 2);
        }

        // 2組の画面の「動いた量」（a − aBase と b − bBase）の差の平均です。
        static float MeanShiftDifference(Texture2D a, Texture2D aBase, Texture2D b, Texture2D bBase, int window)
        {
            int start = (Size - window) / 2;
            float sum = 0f;
            for (int y = start; y < start + window; y++)
            {
                for (int x = start; x < start + window; x++)
                {
                    Color da = a.GetPixel(x, y) - aBase.GetPixel(x, y), db = b.GetPixel(x, y) - bBase.GetPixel(x, y);
                    sum += Mathf.Abs(da.r - db.r) + Mathf.Abs(da.g - db.g);
                }
            }
            return sum / (window * window * 2);
        }

        static float MaxDifference(Texture2D a, Texture2D b)
        {
            Color[] pa = a.GetPixels(), pb = b.GetPixels();
            float worst = 0f;
            for (int i = 0; i < pa.Length; i++)
            {
                worst = Mathf.Max(worst, Mathf.Abs(pa[i].r - pb[i].r), Mathf.Abs(pa[i].g - pb[i].g), Mathf.Abs(pa[i].b - pb[i].b));
            }
            return worst;
        }

        // 板の原点から見たカメラの向きを、接線空間（U の向き、V の向き、板の外向き）で表した、長さ 1 の向きです。
        // 板は −Z を向いているので、外向きの成分は −Z です。
        static Vector3 TangentViewDirection(Vector3 cameraPosition) =>
            new Vector3(cameraPosition.x, cameraPosition.y, -cameraPosition.z).normalized;

        static Vector2 OriginPixel(Camera camera)
        {
            Vector3 viewport = camera.WorldToViewportPoint(Vector3.zero);
            return new Vector2(Mathf.Round(viewport.x * Size), Mathf.Round(viewport.y * Size));
        }

        // ---- テスト ----------------------------------------------------------------------------------------

        [UnityTest] public IEnumerator RD20_シェーダーは視差のキーワードを持ち欄から切り替えられる()
        {
            Shader shader = MyShader;
            Assert.That(shader, Is.Not.Null);
            Assert.That(HasKeyword(shader, R20.ParallaxKeywords.ParallaxMap), Is.True);
            foreach (string keyword in R20.ParallaxKeywords.ParallaxMethodKeywords) Assert.That(HasKeyword(shader, keyword), Is.True, keyword);
            Assert.That(ShaderUtil.GetCurrentCustomEditor(shader), Is.EqualTo(typeof(R20Editor.MyLightingShaderGUI).FullName));
            Shader lit = Shader.Find(R20.Rendering20Scene.UrpLitShaderName);
            Assert.That(HasKeyword(lit, "_PARALLAXMAP"), Is.True, "URP の Lit も視差のキーワードを持つ");

            Material material = Track(R20.Rendering20Scene.NewMaterial(shader, "Rendering 20 keywords"));
            Assert.That(material.IsKeywordEnabled(R20.ParallaxKeywords.ParallaxMap), Is.False, "高さの画像がなければ視差なし");
            R20.ParallaxKeywords.SetTexture(material, "_ParallaxMap", Texture2D.grayTexture);
            Assert.That(material.IsKeywordEnabled(R20.ParallaxKeywords.ParallaxMap), Is.True, "高さの画像を入れると視差あり");
            foreach (R20.ParallaxMethod method in System.Enum.GetValues(typeof(R20.ParallaxMethod)))
            {
                R20.ParallaxKeywords.SetParallaxMethod(material, method);
                Assert.That(R20.ParallaxKeywords.GetParallaxMethod(material), Is.EqualTo(method));
                Assert.That(material.GetFloat("_ParallaxMethod"), Is.EqualTo((float)method), "欄の値もそろう");
                int enabled = 0;
                foreach (string keyword in R20.ParallaxKeywords.ParallaxMethodKeywords) enabled += material.IsKeywordEnabled(keyword) ? 1 : 0;
                Assert.That(enabled, Is.EqualTo(1), "ずらし方のキーワードは1つだけ");
            }
            yield return null;
        }

        [UnityTest] public IEnumerator RD20_強さ0なら視差なしと同じに描く()
        {
            Texture2D uv = UvTexture();
            Texture2D tiles = TileHeights();
            Camera camera = NewCamera(new Vector3(1.5f, 2f, -3.5f));
            Renderer quad = NewQuad(null);
            Texture2D none = null, zero = null, strong = null;
            yield return RenderQuad(camera, quad, UvMaterial(uv, null), result => none = result);
            yield return RenderQuad(camera, quad, UvMaterial(uv, tiles, 0f), result => zero = result);
            yield return RenderQuad(camera, quad, UvMaterial(uv, tiles, 0.08f), result => strong = result);
            float same = MaxDifference(none, zero);
            float moved = MeanUvDifference(none, strong, 96);
            TestContext.WriteLine($"強さ 0 と視差なしの差の最大 {same:F4}、強さ 0.08 で読んだ UV の差の平均 {moved:F4}");
            Assert.That(same, Is.LessThan(0.01f), "強さ 0 なら、高さの画像があっても同じ");
            Assert.That(moved, Is.GreaterThan(0.005f), "強さを上げると、読む UV がずれる");
        }

        [UnityTest] public IEnumerator RD20_Offsetと制限つきのずれは式どおり()
        {
            Texture2D uv = UvTexture();
            Texture2D high = FlatHeights(1f);
            Renderer quad = NewQuad(null);
            const float strength = 0.1f;
            foreach (Vector3 position in new[] { new Vector3(3f, 1.5f, -3f), new Vector3(-3f, 1.5f, -3f) })
            {
                Camera camera = NewCamera(position);
                Vector2 pixel = OriginPixel(camera);
                Texture2D flat = null;
                yield return RenderQuad(camera, quad, UvMaterial(uv, null), result => flat = result);
                Vector2 baseUv = UvAround(flat, pixel, 4);
                Vector3 v = TangentViewDirection(position);
                // 高さ 1 なので、高さ − 0.5 は 0.5 です。ずれ = 向きの xy ÷ (z ＋ Bias) × 0.5 × 強さ。制限つきは割りません。
                var cases = new (string name, R20.ParallaxMethod method, float bias, Vector2 expected)[]
                {
                    ("Offset、Bias 0.42", R20.ParallaxMethod.Offset, 0.42f, new Vector2(v.x, v.y) / (v.z + 0.42f) * 0.5f * strength),
                    ("Offset、Bias 0", R20.ParallaxMethod.Offset, 0f, new Vector2(v.x, v.y) / v.z * 0.5f * strength),
                    ("Limited", R20.ParallaxMethod.Limited, 0.42f, new Vector2(v.x, v.y) * 0.5f * strength),
                };
                foreach (var c in cases)
                {
                    Texture2D shifted = null;
                    yield return RenderQuad(camera, quad, UvMaterial(uv, high, strength, c.method, c.bias), result => shifted = result);
                    Vector2 shift = UvAround(shifted, pixel, 4) - baseUv;
                    TestContext.WriteLine($"カメラ {position} {c.name}: ずれ ({shift.x:F4}, {shift.y:F4})、式 ({c.expected.x:F4}, {c.expected.y:F4})");
                    Assert.That(shift.x, Is.EqualTo(c.expected.x).Within(0.003f), $"{c.name} の U のずれ");
                    Assert.That(shift.y, Is.EqualTo(c.expected.y).Within(0.003f), $"{c.name} の V のずれ");
                }
            }
        }

        [UnityTest] public IEnumerator RD20_光線は一番上から沈んで高さの画像と交わる所を探す()
        {
            Texture2D uv = UvTexture();
            // 0.55 にすると、10 回に分けた光線（1.0, 0.9, …）は 5 歩目の 0.5 で初めて下に入ります。
            Texture2D heights = FlatHeights(0.55f);
            Vector3 position = new Vector3(3f, 1.5f, -3f);
            Camera camera = NewCamera(position);
            Renderer quad = NewQuad(null);
            Vector2 pixel = OriginPixel(camera);
            Texture2D flat = null;
            yield return RenderQuad(camera, quad, UvMaterial(uv, null), result => flat = result);
            Vector2 baseUv = UvAround(flat, pixel, 4);
            Vector3 v = TangentViewDirection(position);
            // Bias 0 なので、1 歩の UV のずれは 向きの xy ÷ z × 強さ ÷ 回数 です。見る向きと反対へ進みます。
            const float strength = 0.1f;
            Vector2 perUnitHeight = new Vector2(v.x, v.y) / v.z * strength;
            var cases = new (string name, R20.ParallaxMethod method, Vector2 expected)[]
            {
                // 0.5 まで沈んだ所で止まります。
                ("Raymarch", R20.ParallaxMethod.Raymarch, -perUnitHeight * 0.5f),
                // 0.6（上）と 0.5（下）を直線でつなぐと、ちょうど 0.55 で交わります。
                ("Interpolate", R20.ParallaxMethod.Interpolate, -perUnitHeight * 0.45f),
                // 0.5 から半分ずつ 3 回探して 0.5375 で止まります（0.55 → 0.525 → 0.5375）。
                ("Search", R20.ParallaxMethod.Search, -perUnitHeight * 0.4625f),
            };
            foreach (var c in cases)
            {
                Texture2D shifted = null;
                yield return RenderQuad(camera, quad, UvMaterial(uv, heights, strength, c.method, 0f, 10), result => shifted = result);
                Vector2 shift = UvAround(shifted, pixel, 4) - baseUv;
                TestContext.WriteLine($"{c.name}: ずれ ({shift.x:F4}, {shift.y:F4})、計算 ({c.expected.x:F4}, {c.expected.y:F4})");
                Assert.That(shift.x, Is.EqualTo(c.expected.x).Within(0.003f), $"{c.name} の U のずれ");
                Assert.That(shift.y, Is.EqualTo(c.expected.y).Within(0.003f), $"{c.name} の V のずれ");
            }
            // 同じ高さでも、Offset（高さ 0.5 を面とする）ではほとんどずれません：(0.55 − 0.5) × 強さ。
            Texture2D offset = null;
            yield return RenderQuad(camera, quad, UvMaterial(uv, heights, strength, R20.ParallaxMethod.Offset, 0f), result => offset = result);
            Vector2 offsetShift = UvAround(offset, pixel, 4) - baseUv;
            TestContext.WriteLine($"Offset: ずれ ({offsetShift.x:F4}, {offsetShift.y:F4})");
            Assert.That(offsetShift.x, Is.EqualTo(perUnitHeight.x * 0.05f).Within(0.003f));
        }

        [UnityTest] public IEnumerator RD20_光線を進める回数が多いほど細かく探した答えに近づく()
        {
            Texture2D uv = UvTexture();
            Texture2D tiles = TileHeights();
            Camera camera = NewCamera(new Vector3(0.8f, 1.6f, -3.2f));
            Renderer quad = NewQuad(null);
            const float strength = 0.08f;
            const int window = 96;
            Texture2D reference = null;
            yield return RenderQuad(camera, quad, UvMaterial(uv, tiles, strength, R20.ParallaxMethod.Interpolate, 0f, 64),
                result => reference = result);
            var errors = new Dictionary<string, float>();
            var cases = new (string name, R20.ParallaxMethod method, int steps)[]
            {
                ("Raymarch 4", R20.ParallaxMethod.Raymarch, 4),
                ("Raymarch 8", R20.ParallaxMethod.Raymarch, 8),
                ("Raymarch 16", R20.ParallaxMethod.Raymarch, 16),
                ("Interpolate 8", R20.ParallaxMethod.Interpolate, 8),
                ("Search 8", R20.ParallaxMethod.Search, 8),
            };
            foreach (var c in cases)
            {
                Texture2D image = null;
                yield return RenderQuad(camera, quad, UvMaterial(uv, tiles, strength, c.method, 0f, c.steps), result => image = result);
                errors[c.name] = MeanUvDifference(image, reference, window);
                TestContext.WriteLine($"{c.name}: 64 回の Interpolate との UV の差の平均 {errors[c.name]:F5}");
            }
            Assert.That(errors["Raymarch 8"], Is.LessThan(errors["Raymarch 4"]), "8 回は 4 回より近い");
            Assert.That(errors["Raymarch 16"], Is.LessThan(errors["Raymarch 8"]), "16 回は 8 回より近い");
            Assert.That(errors["Interpolate 8"], Is.LessThan(errors["Raymarch 8"]), "同じ 8 回なら、直線でつなぐ方が近い");
            Assert.That(errors["Search 8"], Is.LessThan(errors["Raymarch 8"]), "同じ 8 回なら、半分ずつ探す方が近い");
        }

        [UnityTest] public IEnumerator RD20_URPのLitは同じ式で頂点ごとに長さ1にした向きを使う()
        {
            Texture2D uv = UvTexture();
            Renderer quad = NewQuad(null);
            Vector3 position = new Vector3(3f, 1.5f, -3f);
            Camera camera = NewCamera(position);
            Vector2 pixel = OriginPixel(camera);
            Texture2D high = FlatHeights(1f);
            const float strength = 0.1f;
            // URP の Lit は、映り込みをオフにしても、周りの光の色（_GlossyEnvironmentColor）× 0.04 ほどを全体に足します。
            // そこで、強さ 0 の画面からどれだけ動いたかで測ります。
            Texture2D urpFlat = null, urpHigh = null;
            yield return RenderQuad(camera, quad, UrpUvMaterial(uv, high, 0f), result => urpFlat = result);
            yield return RenderQuad(camera, quad, UrpUvMaterial(uv, high, strength), result => urpHigh = result);
            Vector2 urpShift = UvAround(urpHigh, pixel, 4) - UvAround(urpFlat, pixel, 4);

            // 式は同じ（高さ × 強さ − 強さ ÷ 2 に、向きの xy ÷ (z ＋ 0.42) を掛ける）です。違うのは向きの作り方です。
            // URP の Lit は頂点ごとに長さ 1 にした向きを画素へ渡します。板の真ん中（原点）は、2つの三角形が共有する対角線
            // （角 (−2, −2) と (2, 2)）のちょうど中点なので、渡される向きは、その2つの角の向きの平均です。
            Vector3 corner0 = TangentViewDirection(position - new Vector3(-2f, -2f, 0f));
            Vector3 corner3 = TangentViewDirection(position - new Vector3(2f, 2f, 0f));
            Vector3 urpDirection = ((corner0 + corner3) * 0.5f).normalized;
            Vector2 urpExpected = new Vector2(urpDirection.x, urpDirection.y) / (urpDirection.z + 0.42f) * 0.5f * strength;
            // 自作のシェーダーは、長さをそろえずにカメラへの向きを渡すので、平らな板では、その点からカメラへのちょうどの向きです。
            Vector3 exact = TangentViewDirection(position);
            Vector2 mineExpected = new Vector2(exact.x, exact.y) / (exact.z + 0.42f) * 0.5f * strength;
            Texture2D mineFlat = null, mineHigh = null;
            yield return RenderQuad(camera, quad, UvMaterial(uv, null), result => mineFlat = result);
            yield return RenderQuad(camera, quad, UvMaterial(uv, high, strength, R20.ParallaxMethod.Offset, 0.42f), result => mineHigh = result);
            Vector2 mineShift = UvAround(mineHigh, pixel, 4) - UvAround(mineFlat, pixel, 4);

            TestContext.WriteLine($"URP の Lit: ずれ ({urpShift.x:F4}, {urpShift.y:F4})、頂点の向きの平均で計算 ({urpExpected.x:F4}, {urpExpected.y:F4})");
            TestContext.WriteLine($"自作: ずれ ({mineShift.x:F4}, {mineShift.y:F4})、その点の向きで計算 ({mineExpected.x:F4}, {mineExpected.y:F4})");
            Assert.That(urpShift.x, Is.EqualTo(urpExpected.x).Within(0.003f), "URP の Lit の U のずれ");
            Assert.That(urpShift.y, Is.EqualTo(urpExpected.y).Within(0.003f), "URP の Lit の V のずれ");
            Assert.That(mineShift.x, Is.EqualTo(mineExpected.x).Within(0.003f), "自作の U のずれ");
            Assert.That(mineShift.y, Is.EqualTo(mineExpected.y).Within(0.003f), "自作の V のずれ");
            Assert.That(Mathf.Abs(mineShift.y - urpShift.y), Is.GreaterThan(0.004f), "大きな板を近くから見ると、2つの向きの差が見える");
        }

        [UnityTest] public IEnumerator RD20_細部の画像も元の画像と同じだけずれる()
        {
            // 元の画像は 8 × 8 の市松模様、細部の画像は 4 × 4 の市松模様を 2 回くり返して貼ります。画面では同じ模様が重なります。
            // 細部の UV も同じだけずれていれば、視差で模様が動いても、2つの模様は重なったままです。
            Texture2D Checker(int cells)
            {
                var texture = Track(new Texture2D(64, 64, TextureFormat.RGBA32, false, true)
                {
                    wrapMode = TextureWrapMode.Repeat,
                    filterMode = FilterMode.Point,
                });
                var pixels = new Color[64 * 64];
                int cell = 64 / cells;
                for (int y = 0; y < 64; y++)
                {
                    for (int x = 0; x < 64; x++) pixels[y * 64 + x] = (x / cell + y / cell) % 2 == 0 ? Color.white : Color.black;
                }
                texture.SetPixels(pixels);
                texture.Apply(false);
                return texture;
            }
            Texture2D main = Checker(8), detail = Checker(4);
            Texture2D tiles = TileHeights();
            var light = Track(new GameObject("Rendering 20 light")).AddComponent<Light>();
            light.type = LightType.Directional;
            light.shadows = LightShadows.None;
            // 板の正面から当てます（板は −Z を向いているので、+Z へ進む光）。
            light.transform.rotation = Quaternion.identity;
            Camera camera = NewCamera(new Vector3(1.2f, 2.2f, -3.6f));
            Renderer quad = NewQuad(null);

            Material Make(bool withDetail, float strength)
            {
                Material material = Track(R20.Rendering20Scene.NewMaterial(MyShader, "Rendering 20 detail"));
                material.SetFloat("_Smoothness", 0f);
                R20.ParallaxKeywords.SetKeyword(material, "_REFLECTIONS_URP", false);
                R20.ParallaxKeywords.SetKeyword(material, "_REFLECTIONS_OFF", true);
                material.SetFloat("_Reflections", 2f);
                material.SetColor("_Tint", new Color(0.4f, 0.4f, 0.4f, 1f));
                material.SetTexture("_MainTex", main);
                if (withDetail)
                {
                    R20.ParallaxKeywords.SetTexture(material, "_DetailTex", detail);
                    material.SetTextureScale("_DetailTex", new Vector2(2f, 2f));
                }
                R20.ParallaxKeywords.SetTexture(material, "_ParallaxMap", tiles);
                material.SetFloat(R20.Rendering20Scene.ParallaxStrengthId, strength);
                return material;
            }

            // 明るい画素（元の模様の白い所）の並びを比べます。
            static bool[] Bright(Texture2D image)
            {
                Color[] pixels = image.GetPixels();
                var bright = new bool[pixels.Length];
                for (int i = 0; i < pixels.Length; i++) bright[i] = pixels[i].r > 0.1f;
                return bright;
            }
            static float Mismatch(bool[] a, bool[] b)
            {
                int different = 0;
                for (int i = 0; i < a.Length; i++) different += a[i] != b[i] ? 1 : 0;
                return (float)different / a.Length;
            }

            Texture2D flatMain = null, movedMain = null, movedBoth = null;
            yield return RenderQuad(camera, quad, Make(false, 0f), result => flatMain = result);
            yield return RenderQuad(camera, quad, Make(false, 0.08f), result => movedMain = result);
            yield return RenderQuad(camera, quad, Make(true, 0.08f), result => movedBoth = result);
            float moved = Mismatch(Bright(flatMain), Bright(movedMain));
            float apart = Mismatch(Bright(movedMain), Bright(movedBoth));
            TestContext.WriteLine($"視差で明るさの変わった画素 {moved:P1}、細部を重ねて変わった画素 {apart:P1}");
            Assert.That(moved, Is.GreaterThan(0.03f), "視差で模様が動いている");
            Assert.That(apart, Is.LessThan(moved * 0.2f), "細部の模様は元の模様と重なったまま動く");
        }
    }
}
