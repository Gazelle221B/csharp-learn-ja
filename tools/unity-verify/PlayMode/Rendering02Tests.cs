using System.Collections;
using System.Collections.Generic;
using NUnit.Framework;
using UnityEditor;
using UnityEngine;
using UnityEngine.Rendering.Universal;
using UnityEngine.TestTools;
using R02 = CSharpLearn.Rendering.ShaderFundamentals;

namespace UnityVerify
{
    public sealed class Rendering02Tests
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
        R02.Rendering02Scene Helper()
        {
            var host = new GameObject("Rendering 02 helper");
            host.SetActive(false);
            resources.Add(host);
            return host.AddComponent<R02.Rendering02Scene>();
        }

        Camera QuadCamera(Material material)
        {
            // 1×1 の Quad を高さ 1 の正射影カメラで写すと、画像の画素位置がそのまま UV になります。
            var quad = GameObject.CreatePrimitive(PrimitiveType.Quad);
            resources.Add(quad);
            Object.DestroyImmediate(quad.GetComponent<Collider>());
            quad.transform.position = new Vector3(0f, 0f, 0f);
            quad.GetComponent<Renderer>().sharedMaterial = material;

            var camera = new GameObject("Rendering 02 camera").AddComponent<Camera>();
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

        static Texture2D Read(Camera camera)
        {
            var previous = RenderTexture.active;
            var image = new Texture2D(Size, Size, TextureFormat.RGB24, false);
            RenderTexture.active = camera.targetTexture;
            image.ReadPixels(new Rect(0, 0, Size, Size), 0, 0, false);
            image.Apply();
            RenderTexture.active = previous;
            return image;
        }

        // u, v は左下が (0, 0) の位置です。
        static Color32 At(Texture2D image, float u, float v) =>
            image.GetPixel(Mathf.FloorToInt(u * Size), Mathf.FloorToInt(v * Size));

        static void AssertColor(Color32 actual, Color32 expected, string message, int tolerance = 5)
        {
            Assert.That((int)actual.r, Is.EqualTo((int)expected.r).Within(tolerance), $"{message} R 実測 {actual}");
            Assert.That((int)actual.g, Is.EqualTo((int)expected.g).Within(tolerance), $"{message} G 実測 {actual}");
            Assert.That((int)actual.b, Is.EqualTo((int)expected.b).Within(tolerance), $"{message} B 実測 {actual}");
        }

        // URP の既定は Linear です。その場合は、画面へ書くときに値が linear→sRGB 変換されます。
        static bool IsLinear => QualitySettings.activeColorSpace == ColorSpace.Linear;

        static float Written(float value) => IsLinear ? Mathf.LinearToGammaSpace(value) : value;

        // u の位置を含む画素の、中心の座標です。暗い値は変換で差が広がるので、中心の値で比べます。
        static float PixelCenter(float u) => (Mathf.FloorToInt(u * Size) + 0.5f) / Size;

        // シェーダーが (r, g, b) をそのまま返したときに、画面に書かれる色です。
        static Color32 Raw(float r, float g, float b) => new Color(Written(r), Written(g), Written(b), 1f);

        // Texture * _Tint の期待値です。Linear では、リニアの値どうしを掛けてから変換します。
        static Color32 Tinted(Color textureColor, Color tint)
        {
            if (!IsLinear) return textureColor * tint;
            Color product = textureColor.linear * tint.linear;
            return Raw(product.r, product.g, product.b);
        }

        static IEnumerator Frames()
        {
            for (int i = 0; i < 4; i++) yield return null;
        }

        [Test] public void RD02_シェーダーが使えてTintとテクスチャと表示切り替えを持つ()
        {
            Shader shader = Shader.Find("Custom/Rendering/02 My First Shader");
            Assert.That(shader, Is.Not.Null);
            Assert.That(shader.isSupported, Is.True);
            Assert.That(ShaderUtil.ShaderHasError(shader), Is.False);
            foreach (string property in new[] { "_Tint", "_MainTex", "_DebugMode" })
                Assert.That(shader.FindPropertyIndex(property), Is.GreaterThanOrEqualTo(0), property);
            Material material = new Material(shader);
            resources.Add(material);
            Assert.That(material.GetTag("RenderPipeline", false), Is.EqualTo("UniversalPipeline"));
            Assert.That(material.FindPass("UniversalForward"), Is.GreaterThanOrEqualTo(0));
        }

        [UnityTest] public IEnumerator RD02_実カメラでLocalPosとUVとTextureの画素色が変わる()
        {
            var helper = Helper();
            Texture2D pattern = helper.CreatePatternTexture();
            var tint = new Color(1f, 0.5f, 1f, 1f);
            Material material = helper.CreateMaterial(tint, pattern, Vector2.one, Vector2.zero,
                R02.DebugMode.LocalPos);
            resources.Add(material);
            resources.Add(pattern);
            Camera camera = QuadCamera(material);

            yield return Frames();
            Texture2D image = Read(camera);
            resources.Add(image);
            // 位置 -0.5〜0.5 に 0.5 を足すので R は u、G は v、B は z = 0 の 0.5 です。
            void AssertLocalPos(float u, float v, string message) =>
                AssertColor(At(image, u, v), Raw(PixelCenter(u), PixelCenter(v), 0.5f), message);
            AssertLocalPos(0.1f, 0.1f, "LocalPos 左下");
            AssertLocalPos(0.9f, 0.1f, "LocalPos 右下");
            AssertLocalPos(0.1f, 0.9f, "LocalPos 左上");
            AssertLocalPos(0.9f, 0.9f, "LocalPos 右上");

            R02.Rendering02Scene.SetDebugMode(material, R02.DebugMode.UV);
            yield return Frames();
            image = Read(camera);
            resources.Add(image);
            void AssertUv(float u, float v, string message) =>
                AssertColor(At(image, u, v), Raw(PixelCenter(u), PixelCenter(v), 0f), message);
            AssertUv(0.004f, 0.004f, "UV 左下");
            AssertUv(0.5f, 0.25f, "UV 中ほど");
            AssertUv(0.996f, 0.996f, "UV 右上");

            R02.Rendering02Scene.SetDebugMode(material, R02.DebugMode.Texture);
            yield return Frames();
            image = Read(camera);
            resources.Add(image);
            Color32[] source =
            {
                R02.Rendering02Scene.BottomLeft, R02.Rendering02Scene.BottomRight,
                R02.Rendering02Scene.TopLeft, R02.Rendering02Scene.TopRight,
            };
            Color32[] actual =
            {
                At(image, 0.25f, 0.25f), At(image, 0.75f, 0.25f),
                At(image, 0.25f, 0.75f), At(image, 0.75f, 0.75f),
            };
            // Tint で緑がはっきり暗くなることを、元の色と比べて確かめます。
            for (int i = 0; i < 4; i++)
                Assert.That((int)actual[i].g, Is.LessThan(source[i].g - 20), $"象限 {i} の緑 実測 {actual[i]}");
            for (int i = 0; i < 4; i++)
            {
                AssertColor(actual[i], Tinted(source[i], tint), $"象限 {i}");
                for (int j = i + 1; j < 4; j++)
                {
                    int difference = Mathf.Abs(actual[i].r - actual[j].r) + Mathf.Abs(actual[i].g - actual[j].g)
                        + Mathf.Abs(actual[i].b - actual[j].b);
                    Assert.That(difference, Is.GreaterThan(80), $"象限 {i} と {j} は違う色");
                }
            }
        }

        [UnityTest] public IEnumerator RD02_TilingとOffsetとWrapModeで読む場所が変わる()
        {
            var helper = Helper();
            Texture2D pattern = helper.CreatePatternTexture();
            Material material = helper.CreateMaterial(Color.white, pattern, Vector2.one, Vector2.zero,
                R02.DebugMode.Texture);
            resources.Add(material);
            resources.Add(pattern);
            Camera camera = QuadCamera(material);

            yield return Frames();
            Texture2D image = Read(camera);
            resources.Add(image);
            AssertColor(At(image, 0.6f, 0.15f), R02.Rendering02Scene.BottomRight, "等倍の右下");
            AssertColor(At(image, 0.25f, 0.2f), R02.Rendering02Scene.BottomLeft, "等倍の左下");

            // uv' = uv × 2 + 0.25
            material.SetTextureScale("_MainTex", new Vector2(2f, 2f));
            material.SetTextureOffset("_MainTex", new Vector2(0.25f, 0.25f));
            yield return Frames();
            image = Read(camera);
            resources.Add(image);
            AssertColor(At(image, 0.25f, 0.2f), R02.Rendering02Scene.TopRight, "(0.75, 0.65) を読む");
            // (1.45, 0.55) は Repeat なら (0.45, 0.55) の左上、Clamp なら右端の右上です。
            AssertColor(At(image, 0.6f, 0.15f), R02.Rendering02Scene.TopLeft, "Repeat");

            pattern.wrapMode = TextureWrapMode.Clamp;
            yield return Frames();
            image = Read(camera);
            resources.Add(image);
            AssertColor(At(image, 0.6f, 0.15f), R02.Rendering02Scene.TopRight, "Clamp");
            AssertColor(At(image, 0.25f, 0.2f), R02.Rendering02Scene.TopRight, "範囲内は変わらない");
        }

        [UnityTest] public IEnumerator RD02_シーンは作った物だけを破棄する()
        {
            var scene = R02.Rendering02Scene.Create();
            scene.gameObject.SetActive(true);
            yield return null;
            var owned = new List<Object>(scene.OwnedResources);
            Assert.That(owned, Has.Count.EqualTo(2));
            Assert.That(scene.QuadRenderer.sharedMaterial, Is.SameAs(scene.SurfaceMaterial));
            Assert.That(scene.SphereRenderer.sharedMaterial, Is.SameAs(scene.SurfaceMaterial));
            Assert.That(scene.SurfaceTexture.mipmapCount, Is.EqualTo(9));
            Texture2D extra = scene.CreatePatternTexture(16);
            owned.Add(extra);
            Object.DestroyImmediate(scene.gameObject);
            yield return null;
            foreach (Object resource in owned) Assert.That(resource == null, Is.True, "作った物は破棄される");

            var externalTexture = new Texture2D(4, 4);
            var externalMaterial = new Material(Shader.Find(R02.Rendering02Scene.ShaderName));
            resources.Add(externalTexture);
            resources.Add(externalMaterial);
            var withTexture = R02.Rendering02Scene.Create(texture: externalTexture);
            var withMaterial = R02.Rendering02Scene.Create(material: externalMaterial);
            yield return null;
            Assert.That(withTexture.OwnedResources, Has.Count.EqualTo(1), "マテリアルだけを作る");
            Assert.That(withMaterial.OwnedResources, Is.Empty);
            Object.DestroyImmediate(withTexture.gameObject);
            Object.DestroyImmediate(withMaterial.gameObject);
            yield return null;
            Assert.That(externalTexture != null, Is.True, "渡された画像は残す");
            Assert.That(externalMaterial != null, Is.True, "渡されたマテリアルは残す");

            // 再生中に Inspector の Texture 欄を差し替えた場合を、同じ手順で確かめます。
            var swapped = R02.Rendering02Scene.Create();
            resources.Add(swapped.gameObject);
            yield return null;
            Texture2D pattern = swapped.SurfaceTexture;
            var external = new Texture2D(4, 4) { wrapMode = TextureWrapMode.Mirror, filterMode = FilterMode.Point };
            resources.Add(external);
            swapped.texture = external;
            swapped.wrapMode = TextureWrapMode.Clamp;
            swapped.filterMode = FilterMode.Trilinear;
            swapped.ApplySettings();
            Assert.That(swapped.SurfaceMaterial.GetTexture("_MainTex"), Is.SameAs(external));
            Assert.That(swapped.SurfaceTexture, Is.SameAs(external));
            Assert.That(external.wrapMode, Is.EqualTo(TextureWrapMode.Mirror), "渡された画像の設定は変えない");
            Assert.That(external.filterMode, Is.EqualTo(FilterMode.Point), "渡された画像の設定は変えない");

            // 欄を空に戻すと、自作の画像に戻ります。
            swapped.texture = null;
            swapped.ApplySettings();
            Assert.That(swapped.SurfaceMaterial.GetTexture("_MainTex"), Is.SameAs(pattern));
            Assert.That(pattern.wrapMode, Is.EqualTo(TextureWrapMode.Clamp));

            swapped.texture = external;
            swapped.ApplySettings();
            Object.DestroyImmediate(swapped.gameObject);
            yield return null;
            Assert.That(pattern == null, Is.True, "自作の画像は破棄される");
            Assert.That(external != null, Is.True, "差し替えた画像は残る");

            // 最初から画像を渡していて、あとで空にした場合は、自作の画像を作ります。
            var cleared = R02.Rendering02Scene.Create(texture: external);
            resources.Add(cleared.gameObject);
            cleared.texture = null;
            cleared.ApplySettings();
            Assert.That(cleared.OwnedResources, Has.Count.EqualTo(2));
            Assert.That(cleared.SurfaceMaterial.GetTexture("_MainTex"), Is.SameAs(cleared.SurfaceTexture));
            Assert.That(cleared.SurfaceTexture, Is.Not.SameAs(external));
        }
    }
}
