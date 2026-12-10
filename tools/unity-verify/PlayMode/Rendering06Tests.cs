using System.Collections;
using System.Collections.Generic;
using NUnit.Framework;
using UnityEditor;
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.Rendering.Universal;
using UnityEngine.TestTools;
using R06 = CSharpLearn.Rendering.Bumpiness;

namespace UnityVerify
{
    public sealed class Rendering06Tests
    {
        const int Size = 256;
        // 高さの画像は 64 画素。16 画素で 0→1→0 と上り下りする山を、横に4つ並べます。
        const int HeightSize = 64;
        const int Period = 16;
        const float Strength = 4f;

        readonly List<Object> resources = new List<Object>();
        bool previousAsync;
        Light previousSun;
        AmbientMode previousMode;
        Color previousAmbient;
        SphericalHarmonicsL2 previousProbe;

        [SetUp] public void SetUp()
        {
            previousAsync = ShaderUtil.allowAsyncCompilation;
            ShaderUtil.allowAsyncCompilation = false;
            previousSun = RenderSettings.sun;
            previousMode = RenderSettings.ambientMode;
            previousAmbient = RenderSettings.ambientLight;
            previousProbe = RenderSettings.ambientProbe;
            RenderSettings.ambientMode = AmbientMode.Flat;
            RenderSettings.ambientLight = Color.black;
        }

        [TearDown] public void TearDown()
        {
            ShaderUtil.allowAsyncCompilation = previousAsync;
            foreach (var resource in resources)
            {
                if (resource != null) Object.DestroyImmediate(resource);
            }
            resources.Clear();
            RenderSettings.sun = previousSun;
            RenderSettings.ambientMode = previousMode;
            RenderSettings.ambientLight = previousAmbient;
            RenderSettings.ambientProbe = previousProbe;
        }

        T Keep<T>(T resource) where T : Object
        {
            resources.Add(resource);
            return resource;
        }

        // 三角形の波。u 方向（alongU）か v 方向に、Period 画素で 0→1→0 と変わります。
        static float Ramp(int coordinate)
        {
            float t = (coordinate % Period + 0.5f) / Period;
            return t < 0.5f ? t * 2f : 2f - t * 2f;
        }

        Texture2D Heights(bool alongU) => Keep(R06.Rendering06Scene.CreateHeightTexture(HeightSize,
            (x, y) => Ramp(alongU ? x : y), "Test Heights", false));

        Material NewMaterial(R06.BumpMode mode, Texture2D heights)
        {
            Shader shader = Shader.Find(R06.Rendering06Scene.ShaderName);
            var material = Keep(new Material(shader));
            material.SetTexture("_MainTex", Texture2D.whiteTexture);
            material.SetColor("_Tint", new Color(0.8f, 0.8f, 0.8f, 1f));
            material.SetFloat("_Metallic", 0f);
            material.SetFloat("_Smoothness", 0f);
            material.SetTexture("_HeightMap", heights);
            material.SetTexture("_NormalMap", Keep(R06.Rendering06Scene.CreateNormalMapFromHeights(heights, 1f, "Test Normals")));
            material.SetFloat("_BumpScale", Strength);
            R06.Rendering06Scene.SetBumpMode(material, mode);
            return material;
        }

        // −Z を向いた一辺 1 の四角形を、正面から正射影で写します。
        (Camera camera, Transform quad) QuadCamera(Material material, Vector3 scale)
        {
            var quad = Keep(GameObject.CreatePrimitive(PrimitiveType.Quad));
            Object.DestroyImmediate(quad.GetComponent<Collider>());
            quad.transform.localScale = scale;
            quad.GetComponent<Renderer>().sharedMaterial = material;
            var camera = Keep(new GameObject("Rendering 06 camera")).AddComponent<Camera>();
            camera.transform.position = new Vector3(0f, 0f, -4f);
            camera.orthographic = true;
            camera.orthographicSize = 0.5f;
            camera.clearFlags = CameraClearFlags.SolidColor;
            camera.backgroundColor = Color.black;
            camera.allowHDR = false;
            camera.allowMSAA = false;
            camera.GetUniversalAdditionalCameraData().renderPostProcessing = false;
            var target = Keep(new RenderTexture(Size, Size, 24, RenderTextureFormat.ARGB32));
            target.Create();
            camera.targetTexture = target;
            return (camera, quad.transform);
        }

        Light DirectionalLight(Vector3 toLight)
        {
            var light = Keep(new GameObject("Rendering 06 light")).AddComponent<Light>();
            light.type = LightType.Directional;
            light.color = Color.white;
            light.intensity = 1f;
            light.shadows = LightShadows.None;
            light.transform.rotation = Quaternion.LookRotation(-toLight.normalized);
            RenderSettings.sun = light;
            return light;
        }

        // 四角形の頂点の (N, T, B) を、シェーダーと同じ手順でワールド空間へ移します。
        static R06.TangentSpaceVisualizer.TangentFrame QuadFrame(Transform quad)
        {
            Mesh mesh = quad.GetComponent<MeshFilter>().sharedMesh;
            return R06.TangentSpaceVisualizer.ComputeTangentFrame(mesh.normals[0], mesh.tangents[0], quad.localToWorldMatrix,
                R06.TangentSpaceVisualizer.OddNegativeScale(quad));
        }

        Texture2D Read(Camera camera)
        {
            var previous = RenderTexture.active;
            var image = Keep(new Texture2D(Size, Size, TextureFormat.RGB24, false));
            RenderTexture.active = camera.targetTexture;
            image.ReadPixels(new Rect(0, 0, Size, Size), 0, 0, false);
            image.Apply();
            RenderTexture.active = previous;
            return image;
        }

        static IEnumerator Frames()
        {
            for (int i = 0; i < 4; i++) yield return null;
        }

        static bool IsLinear => QualitySettings.activeColorSpace == ColorSpace.Linear;

        static float Luma(Color32 written)
        {
            Color c = written;
            if (IsLinear) c = c.linear;
            return (c.r + c.g + c.b) / 3f;
        }

        // 画面の位置 (u, v)（0〜1、左下が 0）の明るさです。
        static float At(Texture2D image, float u, float v) =>
            Luma(image.GetPixel(Mathf.Clamp(Mathf.FloorToInt(u * Size), 0, Size - 1), Mathf.Clamp(Mathf.FloorToInt(v * Size), 0, Size - 1)));

        // 山の上り坂と下り坂の真ん中の、画面の位置です（山は横に4つ並ぶ）。
        static readonly float[] Rising = { 0.0625f, 0.3125f, 0.5625f, 0.8125f };
        static readonly float[] Falling = { 0.1875f, 0.4375f, 0.6875f, 0.9375f };

        static float Average(Texture2D image, float[] places, bool alongU, float other = 0.5f)
        {
            float sum = 0f;
            foreach (float p in places) sum += alongU ? At(image, p, other) : At(image, other, p);
            return sum / places.Length;
        }

        [Test] public void RD06_でこぼこのシェーダーが使えて必要なプロパティとキーワードを持つ()
        {
            Debug.Log($"Rendering06 tests color space: {QualitySettings.activeColorSpace}");
            Shader shader = Shader.Find(R06.Rendering06Scene.ShaderName);
            Assert.That(shader, Is.Not.Null);
            Assert.That(shader.isSupported, Is.True);
            Assert.That(ShaderUtil.ShaderHasError(shader), Is.False);
            foreach (string property in new[]
            {
                "_Tint", "_MainTex", "_NormalMap", "_BumpScale", "_DetailTex", "_DetailNormalMap", "_DetailBumpScale",
                "_HeightMap", "_BumpMode",
            })
                Assert.That(shader.FindPropertyIndex(property), Is.GreaterThanOrEqualTo(0), property);
            Assert.That(shader.GetPropertyTextureDefaultName(shader.FindPropertyIndex("_NormalMap")), Is.EqualTo("bump"));
            var material = Keep(new Material(shader));
            Assert.That(material.GetTag("RenderPipeline", false), Is.EqualTo("UniversalPipeline"));
            Assert.That(material.FindPass("UniversalForward"), Is.GreaterThanOrEqualTo(0));
            var keywords = new List<string>();
            foreach (var keyword in shader.keywordSpace.keywordNames) keywords.Add(keyword);
            foreach (string keyword in new[]
            {
                "_BUMPMODE_NORMALMAP", "_BUMPMODE_HEIGHTMAP", "_BUMPMODE_DETAILNORMAL", "_BUMPMODE_FLAT", "_ADDITIONAL_LIGHTS",
            })
                Assert.That(keywords, Does.Contain(keyword));
            Assert.That(keywords, Does.Not.Contain("_MAIN_LIGHT_SHADOWS_SCREEN"), "画面の影のキーワードは使わない");
            // 法線の色の詰め方：−1〜1 を 0〜1 にし、A は 1（x = R × A で読まれても R のまま）。
            Color encoded = R06.Rendering06Scene.EncodeNormal(new Vector3(-0.6f, 0f, 0.8f));
            Assert.That(encoded.r, Is.EqualTo(0.2f).Within(1e-5f));
            Assert.That(encoded.g, Is.EqualTo(0.5f).Within(1e-5f));
            Assert.That(encoded.a, Is.EqualTo(1f));
            Assert.That(encoded.r * encoded.a * 2f - 1f, Is.EqualTo(-0.6f).Within(1e-5f), "DXT5nm の読み方でも x が戻る");
        }

        [UnityTest] public IEnumerator RD06_高さの画像の中心差分で上り坂と下り坂の明暗が入れ替わる()
        {
            Texture2D heights = Heights(alongU: true);
            Material material = NewMaterial(R06.BumpMode.HeightMap, heights);
            (Camera camera, Transform quad) = QuadCamera(material, Vector3.one);
            var frame = QuadFrame(quad);
            // 右上がり（U が増えると高くなる）の斜面は、法線が −T の側へ傾きます。光を −T の側から当てます。
            Vector3 fromMinusT = -frame.Tangent + frame.Normal;
            Light light = DirectionalLight(fromMinusT);

            yield return Frames();
            Texture2D image = Read(camera);
            float rising = Average(image, Rising, true), falling = Average(image, Falling, true);
            Assert.That(rising, Is.GreaterThan(falling * 1.5f), $"−T から照らすと上り坂が明るい {rising} > {falling}");

            light.transform.rotation = Quaternion.LookRotation(-(frame.Tangent + frame.Normal).normalized);
            yield return Frames();
            image = Read(camera);
            float risingT = Average(image, Rising, true), fallingT = Average(image, Falling, true);
            Assert.That(fallingT, Is.GreaterThan(risingT * 1.5f), $"+T から照らすと下り坂が明るい {fallingT} > {risingT}");

            // 斜面の傾き：中心差分は (h(u−½) − h(u+½)) × _BumpScale = ∓(2 / 16) × 4 = ∓0.5。
            // 光を真正面から当てたときの明るさ dot(N, L) は 1 / √(1 + 0.5²) ≈ 0.894 倍になります。
            light.transform.rotation = Quaternion.LookRotation(-frame.Normal);
            R06.Rendering06Scene.SetBumpMode(material, R06.BumpMode.Flat);
            yield return Frames();
            float flat = At(Read(camera), 0.3125f, 0.5f);
            R06.Rendering06Scene.SetBumpMode(material, R06.BumpMode.HeightMap);
            yield return Frames();
            float tilted = At(Read(camera), 0.3125f, 0.5f);
            float expected = 1f / Mathf.Sqrt(1f + 0.25f);
            Assert.That(tilted / flat, Is.EqualTo(expected).Within(0.05f), $"傾いた分だけ暗い 実測 {tilted / flat}");
        }

        [UnityTest] public IEnumerator RD06_法線の画像は強さ0で平らと一致し高さの画像と同じ明暗になる()
        {
            Texture2D heights = Heights(alongU: true);
            Material material = NewMaterial(R06.BumpMode.Flat, heights);
            (Camera camera, Transform quad) = QuadCamera(material, Vector3.one);
            var frame = QuadFrame(quad);
            DirectionalLight(-frame.Tangent + frame.Normal);

            yield return Frames();
            Texture2D flat = Read(camera);
            R06.Rendering06Scene.SetBumpMode(material, R06.BumpMode.NormalMap);
            material.SetFloat("_BumpScale", 0f);
            yield return Frames();
            Texture2D zero = Read(camera);
            foreach (float u in new[] { 0.0625f, 0.1875f, 0.5f, 0.8125f })
                Assert.That(At(zero, u, 0.5f), Is.EqualTo(At(flat, u, 0.5f)).Within(0.01f), $"強さ 0 は平ら u = {u}");
            Assert.That(Average(zero, Rising, true), Is.EqualTo(Average(zero, Falling, true)).Within(0.01f), "強さ 0 では明暗の差がない");

            material.SetFloat("_BumpScale", Strength);
            yield return Frames();
            Texture2D normalMapped = Read(camera);
            float rising = Average(normalMapped, Rising, true), falling = Average(normalMapped, Falling, true);
            Assert.That(rising, Is.GreaterThan(falling * 1.5f), $"法線の画像でも上り坂が明るい {rising} > {falling}");

            // 同じ高さから作った法線の画像は、シェーダーの中で高さから求めた法線と同じ明るさになります。
            // A = 1 で詰めているので、URP の UnpackNormalScale（x = R × A）でも x がそのまま戻ります。
            R06.Rendering06Scene.SetBumpMode(material, R06.BumpMode.HeightMap);
            yield return Frames();
            Texture2D fromHeights = Read(camera);
            foreach (float u in new[] { Rising[1], Falling[1], Rising[2], Falling[2] })
            {
                Assert.That(At(normalMapped, u, 0.5f), Is.EqualTo(At(fromHeights, u, 0.5f)).Within(0.02f),
                    $"法線の画像と高さの画像が一致 u = {u}");
            }
            // 強さを 1 から 4 に上げると、上り坂と下り坂の差が広がります。
            R06.Rendering06Scene.SetBumpMode(material, R06.BumpMode.NormalMap);
            material.SetFloat("_BumpScale", 1f);
            yield return Frames();
            Texture2D weak = Read(camera);
            float weakGap = Average(weak, Rising, true) - Average(weak, Falling, true);
            Assert.That(weakGap, Is.GreaterThan(0.005f));
            Assert.That(rising - falling, Is.GreaterThan(weakGap * 2f), $"強いほど明暗の差が大きい {rising - falling} > {weakGap}");
        }

        [UnityTest] public IEnumerator RD06_細部の法線はWhiteoutで元の斜面を保ったまま細かい凹凸を足す()
        {
            Texture2D heights = Heights(alongU: true);
            Material material = NewMaterial(R06.BumpMode.DetailNormal, heights);
            // 細部は v 方向の、8 画素で上り下りする細かい山です。
            Texture2D detailHeights = Keep(R06.Rendering06Scene.CreateHeightTexture(HeightSize,
                (x, y) => { float t = (y % 8 + 0.5f) / 8f; return t < 0.5f ? t * 2f : 2f - t * 2f; }, "Test Detail Heights", false));
            material.SetTexture("_DetailNormalMap", Keep(R06.Rendering06Scene.CreateNormalMapFromHeights(detailHeights, 1f, "Test Detail Normals")));
            material.SetTexture("_DetailTex", Texture2D.grayTexture);
            material.SetFloat("_DetailBumpScale", 0f);
            (Camera camera, Transform quad) = QuadCamera(material, Vector3.one);
            var frame = QuadFrame(quad);
            // 左（−T）と上（+B）の両方から、手前寄りに光を当てます。
            DirectionalLight(-frame.Tangent + frame.Binormal + frame.Normal * 1.2f);

            // 細部の強さを v に沿って並べた 8 つの画素の、明るさの幅を求めます。
            float Spread(Texture2D image, float u)
            {
                float min = float.MaxValue, max = float.MinValue;
                for (int i = 0; i < 8; i++)
                {
                    float v = 0.3f + (i + 0.5f) / 64f;
                    float value = At(image, u, v);
                    min = Mathf.Min(min, value);
                    max = Mathf.Max(max, value);
                }
                return max - min;
            }

            yield return Frames();
            Texture2D plain = Read(camera);
            Assert.That(Spread(plain, Rising[1]), Is.LessThan(0.02f), "細部の強さ 0 では v に沿って同じ明るさ");

            material.SetFloat("_DetailBumpScale", Strength);
            yield return Frames();
            Texture2D detailed = Read(camera);
            Assert.That(Spread(detailed, Rising[1]), Is.GreaterThan(0.08f), "上り坂の上にも細かい明暗が乗る");
            Assert.That(Spread(detailed, Falling[1]), Is.GreaterThan(0.05f), "下り坂の上にも細かい明暗が乗る");
            // Whiteout は元の傾き (xy) に細部の傾きを足すので、大きな斜面の明暗の向きはそのままです。
            float rising = Average(detailed, Rising, true, 0.37f), falling = Average(detailed, Falling, true, 0.37f);
            Assert.That(rising, Is.GreaterThan(falling), $"大きな斜面の明暗も残る {rising} > {falling}");

            // 式でも確かめます。単純な平均は傾きを半分にしてしまいますが、Whiteout は両方の傾きを残します。
            Vector3 main = new Vector3(-0.5f, 0f, 1f).normalized, detail = new Vector3(0f, 0.5f, 1f).normalized;
            Vector3 whiteout = new Vector3(main.x + detail.x, main.y + detail.y, main.z * detail.z).normalized;
            Vector3 average = ((main + detail) * 0.5f).normalized;
            Assert.That(Mathf.Abs(whiteout.x / whiteout.z), Is.GreaterThan(Mathf.Abs(average.x / average.z) * 1.5f));
        }

        [UnityTest] public IEnumerator RD06_細部の強さ0では傾きの大きい細部の法線マップでも主の法線マップだけと同じ明るさ()
        {
            Texture2D heights = Heights(alongU: true);
            Material material = NewMaterial(R06.BumpMode.DetailNormal, heights);
            // 細部は v 方向に 8 画素で上り下りする山を、強さ 4 で作ります。傾きが大きいので z は 0.9 より小さくなります。
            Texture2D detailHeights = Keep(R06.Rendering06Scene.CreateHeightTexture(HeightSize,
                (x, y) => { float t = (y % 8 + 0.5f) / 8f; return t < 0.5f ? t * 2f : 2f - t * 2f; }, "Test Steep Detail Heights", false));
            Texture2D steepDetail = Keep(R06.Rendering06Scene.CreateNormalMapFromHeights(detailHeights, Strength, "Test Steep Detail Normals"));
            float steepZ = steepDetail.GetPixel(3, 1).b * 2f - 1f;
            Assert.That(steepZ, Is.LessThan(0.9f), $"細部の法線は大きく傾いている z = {steepZ}");
            // 比べる相手：平らな細部の法線マップ (0, 0, 1)。細部の色の画像は同じなので、違いは法線だけです。
            Texture2D flatDetail = Keep(R06.Rendering06Scene.CreateNormalMapFromHeights(
                Keep(R06.Rendering06Scene.CreateHeightTexture(HeightSize, (x, y) => 0.5f, "Test Flat Heights", false)), 1f, "Test Flat Detail Normals"));
            material.SetTexture("_DetailTex", Texture2D.grayTexture);
            material.SetFloat("_DetailBumpScale", 0f);
            (Camera camera, Transform quad) = QuadCamera(material, Vector3.one);
            var frame = QuadFrame(quad);
            DirectionalLight(-frame.Tangent + frame.Normal);

            material.SetTexture("_DetailNormalMap", flatDetail);
            yield return Frames();
            Texture2D mainOnly = Read(camera);
            material.SetTexture("_DetailNormalMap", steepDetail);
            yield return Frames();
            Texture2D zeroDetail = Read(camera);
            // 主の法線マップが傾いている上り坂と下り坂で、v に沿って細部の山1つ分を並べて比べます。
            foreach (float u in new[] { Rising[1], Falling[1], Rising[2], Falling[2] })
            {
                for (int i = 0; i < 8; i++)
                {
                    float v = 0.3f + (i + 0.5f) / 64f;
                    Assert.That(At(zeroDetail, u, v), Is.EqualTo(At(mainOnly, u, v)).Within(0.01f),
                        $"細部の強さ 0 なら細部の模様は消える u = {u}, v = {v}");
                }
            }
        }

        [UnityTest] public IEnumerator RD06_接線空間は負の拡大縮小でも従法線の向きを保つ()
        {
            // 計算：X を −1 倍すると接線は逆を向きますが、GetOddNegativeScale() で従法線は元の向きのままです。
            var host = Keep(GameObject.CreatePrimitive(PrimitiveType.Sphere));
            Mesh sphere = host.GetComponent<MeshFilter>().sharedMesh;
            Vector3[] normals = sphere.normals;
            Vector4[] tangents = sphere.tangents;
            Matrix4x4 mirror = Matrix4x4.Scale(new Vector3(-1f, 1f, 1f));
            for (int i = 0; i < normals.Length; i += 37)
            {
                var plain = R06.TangentSpaceVisualizer.ComputeTangentFrame(normals[i], tangents[i], Matrix4x4.identity, 1f);
                var mirroredFrame = R06.TangentSpaceVisualizer.ComputeTangentFrame(normals[i], tangents[i], mirror, -1f);
                Assert.That(Vector3.Dot(plain.Normal, plain.Tangent), Is.EqualTo(0f).Within(0.02f), $"N と T は直交 {i}");
                Assert.That(Vector3.Dot(plain.Normal, plain.Binormal), Is.EqualTo(0f).Within(0.02f), $"N と B は直交 {i}");
                Assert.That(Vector3.Dot(plain.Tangent, plain.Binormal), Is.EqualTo(0f).Within(0.02f), $"T と B は直交 {i}");
                Assert.That(plain.Binormal.magnitude, Is.EqualTo(1f).Within(0.02f));
                // 鏡に映した従法線は、元の従法線を鏡に映したものと同じ向きです（裏返らない）。
                Assert.That(Vector3.Dot(mirroredFrame.Binormal, mirror.MultiplyVector(plain.Binormal)), Is.GreaterThan(0.98f), $"鏡像の従法線 {i}");
                Assert.That(Vector3.Dot(mirroredFrame.Tangent, mirror.MultiplyVector(plain.Tangent)), Is.GreaterThan(0.98f), $"鏡像の接線 {i}");
            }
            Assert.That(R06.TangentSpaceVisualizer.OddNegativeScale(host.transform), Is.EqualTo(1f));
            host.transform.localScale = new Vector3(-1f, 1f, 1f);
            Assert.That(R06.TangentSpaceVisualizer.OddNegativeScale(host.transform), Is.EqualTo(-1f));
            host.transform.localScale = new Vector3(-1f, -1f, 1f);
            Assert.That(R06.TangentSpaceVisualizer.OddNegativeScale(host.transform), Is.EqualTo(1f), "負が2つなら元に戻る");
            Object.DestroyImmediate(host);

            // 描画：v 方向の山を付けた四角形を、そのままと X を −1 倍した形で写します。
            // 鏡にしても v（上下）の向きは変わらないので、上から照らすと同じ高さの段が明るくなるはずです。
            Texture2D heights = Heights(alongU: false);
            Material material = NewMaterial(R06.BumpMode.NormalMap, heights);
            (Camera camera, Transform quad) = QuadCamera(material, Vector3.one);
            Light testLight = DirectionalLight(new Vector3(0f, 1f, -1f));
            yield return Frames();
            Texture2D normal = Read(camera);
            float risingUp = Average(normal, Rising, false), fallingUp = Average(normal, Falling, false);
            Assert.That(fallingUp, Is.GreaterThan(risingUp * 1.5f), $"上から照らすと下り坂（上を向く面）が明るい {fallingUp} > {risingUp}");

            quad.localScale = new Vector3(-1f, 1f, 1f);
            var frame = QuadFrame(quad);
            Assert.That(frame.Binormal.y, Is.GreaterThan(0.99f), "鏡にした四角形でも従法線は上 (+Y)");
            Assert.That(frame.Tangent.x, Is.LessThan(-0.99f), "接線は左 (−X) を向く");
            yield return Frames();
            Texture2D mirrored = Read(camera);
            float risingMirror = Average(mirrored, Rising, false), fallingMirror = Average(mirrored, Falling, false);
            Assert.That(fallingMirror, Is.GreaterThan(risingMirror * 1.5f), $"鏡にしても同じ段が明るい {fallingMirror} > {risingMirror}");
            Assert.That(fallingMirror, Is.EqualTo(fallingUp).Within(0.03f), "鏡にしても明るさは同じ");

            // RenderSettings.sun が空のときは一番明るい平行光が返るので、テストの光を先に消します。
            Object.DestroyImmediate(testLight.gameObject);
            // シーン：作った画像とマテリアルは破棄され、鏡の球には X に −1 が入っています。
            var scene = R06.Rendering06Scene.Create(R06.BumpMode.HeightMap);
            yield return null;
            var owned = new List<Object>(scene.OwnedResources);
            Assert.That(owned, Has.Count.EqualTo(6), "マテリアル・地の色・高さ・法線・細部の色・細部の法線");
            Assert.That(scene.MirroredRenderer.transform.localScale.x, Is.LessThan(0f));
            Assert.That(scene.SphereRenderer.GetComponent<R06.TangentSpaceVisualizer>(), Is.Not.Null);
            Assert.That(scene.SurfaceMaterial.IsKeywordEnabled("_BUMPMODE_HEIGHTMAP"), Is.True);
            Assert.That(scene.SurfaceMaterial.GetTexture("_NormalMap"), Is.SameAs(scene.NormalMap));
            Assert.That(scene.NormalMap.GetPixel(0, 0).a, Is.EqualTo(1f), "法線の画像の A は 1");
            scene.bumpMode = R06.BumpMode.DetailNormal;
            scene.detailTiling = 6f;
            scene.bumpScale = 0.5f;
            scene.ApplySettings();
            Assert.That(scene.SurfaceMaterial.IsKeywordEnabled("_BUMPMODE_DETAILNORMAL"), Is.True);
            Assert.That(scene.SurfaceMaterial.IsKeywordEnabled("_BUMPMODE_HEIGHTMAP"), Is.False);
            Assert.That(scene.SurfaceMaterial.GetTextureScale("_DetailTex"), Is.EqualTo(new Vector2(6f, 6f)));
            Assert.That(scene.SurfaceMaterial.GetFloat("_BumpScale"), Is.EqualTo(0.5f).Within(1e-5f));
            Assert.That(RenderSettings.sun, Is.SameAs(scene.MainLight));
            yield return null;
            Object.DestroyImmediate(scene.gameObject);
            yield return null;
            foreach (Object resource in owned) Assert.That(resource == null, Is.True, "作った物は破棄される");
            Assert.That(RenderSettings.sun == null, Is.True, "破棄した光は sun から外す");
            Assert.That(RenderSettings.ambientLight, Is.EqualTo(Color.black), "環境光を元に戻す");
        }
    }
}
