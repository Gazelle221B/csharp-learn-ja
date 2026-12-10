using System.Collections;
using System.Collections.Generic;
using NUnit.Framework;
using UnityEditor;
using UnityEngine;
using UnityEngine.Rendering.Universal;
using UnityEngine.TestTools;
using R04 = CSharpLearn.Rendering.TheFirstLight;

namespace UnityVerify
{
    public sealed class Rendering04Tests
    {
        const int Size = 256;
        // URP の HALF_MIN_SQRT と HALF_MIN です（BRDF.hlsl の粗さの下限）。
        const float HalfMinSqrt = 0.0078125f;
        const float HalfMin = 6.103515625e-5f;
        static readonly Color Albedo = new Color(0.8f, 0.6f, 0.4f, 1f);

        readonly List<Object> resources = new List<Object>();
        bool previousAsync;
        Light previousSun;

        [SetUp] public void SetUp()
        {
            previousAsync = ShaderUtil.allowAsyncCompilation;
            ShaderUtil.allowAsyncCompilation = false;
            previousSun = RenderSettings.sun;
        }

        [TearDown] public void TearDown()
        {
            ShaderUtil.allowAsyncCompilation = previousAsync;
            RenderSettings.sun = previousSun;
            foreach (var resource in resources)
            {
                if (resource != null) Object.DestroyImmediate(resource);
            }
            resources.Clear();
        }

        R04.Rendering04Scene Helper()
        {
            var host = new GameObject("Rendering 04 helper");
            host.SetActive(false);
            resources.Add(host);
            return host.AddComponent<R04.Rendering04Scene>();
        }

        // 光が来る向き toLight を受け取り、白・強さ 1 の平行光を置きます。
        Light DirectionalLight(Vector3 toLight)
        {
            var light = new GameObject("Rendering 04 light").AddComponent<Light>();
            resources.Add(light.gameObject);
            light.type = LightType.Directional;
            light.color = Color.white;
            light.intensity = 1f;
            light.shadows = LightShadows.None;
            light.transform.rotation = Quaternion.LookRotation(-toLight);
            RenderSettings.sun = light;
            return light;
        }

        // 球を +Z 向きの正射影カメラで写します。halfHeight は写す範囲の高さの半分です。
        (Camera camera, Transform shape) SphereCamera(Material material, Vector3 scale, float halfHeight)
        {
            var sphere = GameObject.CreatePrimitive(PrimitiveType.Sphere);
            resources.Add(sphere);
            Object.DestroyImmediate(sphere.GetComponent<Collider>());
            sphere.transform.localScale = scale;
            sphere.GetComponent<Renderer>().sharedMaterial = material;

            var camera = new GameObject("Rendering 04 camera").AddComponent<Camera>();
            resources.Add(camera.gameObject);
            camera.transform.position = new Vector3(0f, 0f, -4f);
            camera.orthographic = true;
            camera.orthographicSize = halfHeight;
            camera.clearFlags = CameraClearFlags.SolidColor;
            camera.backgroundColor = Color.black;
            camera.allowHDR = false;
            camera.allowMSAA = false;
            camera.GetUniversalAdditionalCameraData().renderPostProcessing = false;
            var target = new RenderTexture(Size, Size, 24, RenderTextureFormat.ARGB32);
            target.Create();
            resources.Add(target);
            camera.targetTexture = target;
            return (camera, sphere.transform);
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

        static IEnumerator Frames()
        {
            for (int i = 0; i < 4; i++) yield return null;
        }

        static bool IsLinear => QualitySettings.activeColorSpace == ColorSpace.Linear;

        // 画面の色を、シェーダーの中で計算した値へ戻します。Linear では sRGB からリニアへ戻します。
        static Color Shaded(Color32 written)
        {
            Color color = written;
            return IsLinear ? color.linear : color;
        }

        static Color ShadingAlbedo => IsLinear ? Albedo.linear : Albedo;

        // [Gamma] 付きの値は、Linear ではリニアへ直されてからシェーダーに届きます。
        static float GammaProperty(float value) => IsLinear ? Mathf.GammaToLinearSpace(value) : value;

        static int Pixel(float u) => Mathf.Clamp(Mathf.FloorToInt(u * Size), 0, Size - 1);

        static Color32 At(Texture2D image, float u, float v) => image.GetPixel(Pixel(u), Pixel(v));

        // 画素の中心の位置を、カメラの中心を 0 とした座標で返します。
        static Vector2 PixelPosition(float u, float v, float halfHeight) =>
            new Vector2(((Pixel(u) + 0.5f) / Size - 0.5f) * 2f * halfHeight, ((Pixel(v) + 0.5f) / Size - 0.5f) * 2f * halfHeight);

        // 半径 0.5 の球を、手前 (−Z) から見た画素の法線です。
        static Vector3 SphereNormal(float u, float v)
        {
            Vector2 p = PixelPosition(u, v, 0.5f) * 2f;
            return new Vector3(p.x, p.y, -Mathf.Sqrt(Mathf.Max(0f, 1f - p.sqrMagnitude)));
        }

        static void AssertShaded(Color32 actual, Color expected, string message, float tolerance = 0.04f)
        {
            Color shaded = Shaded(actual);
            var clamped = new Color(Mathf.Clamp01(expected.r), Mathf.Clamp01(expected.g), Mathf.Clamp01(expected.b));
            Assert.That(shaded.r, Is.EqualTo(clamped.r).Within(tolerance), $"{message} R 実測 {actual} 期待 {clamped}");
            Assert.That(shaded.g, Is.EqualTo(clamped.g).Within(tolerance), $"{message} G 実測 {actual} 期待 {clamped}");
            Assert.That(shaded.b, Is.EqualTo(clamped.b).Within(tolerance), $"{message} B 実測 {actual} 期待 {clamped}");
        }

        // URP の BRDF.hlsl は Gamma / Linear とも kDielectricSpec = 0.04 固定です（Built-in RP の Gamma の 0.2209 とは異なります）。
        // MyFirstLightingShader の BlinnPhong と同じ計算です（白い光、V = (0, 0, −1)）。toLight を省くと L = V です。
        static Color BlinnPhong(Vector3 normal, float metallic, float smoothness, Vector3? toLight = null)
        {
            float m = GammaProperty(metallic);
            Vector3 l = (toLight ?? Vector3.back).normalized;
            Vector3 h = (l + Vector3.back).normalized;
            float nDotL = Mathf.Clamp01(Vector3.Dot(normal, l));
            float nDotH = Mathf.Clamp01(Vector3.Dot(normal, h));
            Color a = ShadingAlbedo;
            Color specularTint = Color.Lerp(new Color(0.04f, 0.04f, 0.04f), a, m);
            float oneMinusReflectivity = 0.96f - m * 0.96f;
            float highlight = nDotL > 0f ? Mathf.Pow(nDotH, 1f + smoothness * 100f) : 0f;
            return a * (oneMinusReflectivity * nDotL) + specularTint * highlight;
        }

        // URP の InitializeBRDFData と LightingPhysicallyBased（DirectBRDFSpecular）と同じ計算です。
        static Color Pbr(Vector3 normal, float metallic, float smoothness)
        {
            float m = GammaProperty(metallic);
            float nDotL = Mathf.Clamp01(Vector3.Dot(normal, Vector3.back));
            Color a = ShadingAlbedo;
            Color diffuse = a * (0.96f - m * 0.96f);
            Color specular = Color.Lerp(new Color(0.04f, 0.04f, 0.04f), a, m);
            float perceptualRoughness = 1f - smoothness;
            float roughness = Mathf.Max(perceptualRoughness * perceptualRoughness, HalfMinSqrt);
            float roughness2 = Mathf.Max(roughness * roughness, HalfMin);
            float normalization = roughness * 4f + 2f;
            // 光と視線が同じ向きなので H = L、LoH = 1 です。
            float noH = nDotL;
            float d = noH * noH * (roughness2 - 1f) + 1.00001f;
            float specularTerm = roughness2 / (d * d * 1f * normalization);
            Color brdf = diffuse + specular * specularTerm;
            return brdf * nDotL;
        }

        static Material NewMaterial(R04.Rendering04Scene helper, R04.ShadingMode mode, float metallic, float smoothness) =>
            helper.CreateMaterial(mode, Albedo, metallic, smoothness, null);

        [Test] public void RD04_ライティングのシェーダーが使えて必要なプロパティを持つ()
        {
            // 結果のログで、どちらの色空間で確かめたかが分かるようにします。
            Debug.Log($"Rendering04 tests color space: {QualitySettings.activeColorSpace}");
            Shader shader = Shader.Find(R04.Rendering04Scene.ShaderName);
            Assert.That(shader, Is.Not.Null);
            Assert.That(shader.isSupported, Is.True);
            Assert.That(ShaderUtil.ShaderHasError(shader), Is.False);
            foreach (string property in new[] { "_Tint", "_MainTex", "_Metallic", "_Smoothness", "_ShadingMode" })
                Assert.That(shader.FindPropertyIndex(property), Is.GreaterThanOrEqualTo(0), property);
            int metallic = shader.FindPropertyIndex("_Metallic");
            Assert.That(shader.GetPropertyFlags(metallic) & UnityEngine.Rendering.ShaderPropertyFlags.Gamma,
                Is.EqualTo(UnityEngine.Rendering.ShaderPropertyFlags.Gamma), "_Metallic には [Gamma]");
            Assert.That(shader.GetPropertyRangeLimits(metallic), Is.EqualTo(new Vector2(0f, 1f)));
            var material = new Material(shader);
            resources.Add(material);
            Assert.That(material.GetTag("RenderPipeline", false), Is.EqualTo("UniversalPipeline"));
            Assert.That(material.FindPass("UniversalForward"), Is.GreaterThanOrEqualTo(0));
            var keywords = new List<string>();
            foreach (var keyword in shader.keywordSpace.keywordNames) keywords.Add(keyword);
            foreach (string keyword in new[] { "_SHADINGMODE_PBR", "_SHADINGMODE_BLINNPHONG", "_SHADINGMODE_DIFFUSE", "_SHADINGMODE_NORMALS" })
                Assert.That(keywords, Does.Contain(keyword));
            Assert.That(keywords, Does.Not.Contain("_MAIN_LIGHT_SHADOWS_SCREEN"), "画面の影のキーワードは使わない");
        }

        [UnityTest] public IEnumerator RD04_非一様な拡大縮小でも法線は面に垂直なまま長さ1になる()
        {
            var helper = Helper();
            DirectionalLight(Vector3.back);
            Material material = NewMaterial(helper, R04.ShadingMode.Normals, 0f, 0.5f);
            resources.Add(material);
            const float halfHeight = 1.6f;
            var scale = new Vector3(3f, 0.5f, 1f);
            (Camera camera, Transform shape) = SphereCamera(material, scale, halfHeight);

            yield return Frames();
            Texture2D image = Read(camera);
            // 楕円体の半径は (1.5, 0.25, 0.5)。表面の法線は (x / a², y / b², z / c²) の向きです。
            Vector3 radii = scale * 0.5f;
            Vector3 Correct(Vector2 p)
            {
                float zz = 1f - p.x * p.x / (radii.x * radii.x) - p.y * p.y / (radii.y * radii.y);
                float z = -radii.z * Mathf.Sqrt(Mathf.Max(0f, zz));
                return new Vector3(p.x / (radii.x * radii.x), p.y / (radii.y * radii.y), z / (radii.z * radii.z)).normalized;
            }
            // モデル行列をそのまま法線に掛けた、間違った向きです。
            Vector3 Wrong(Vector2 p)
            {
                Vector3 local = Correct(p);
                Vector3 objectNormal = new Vector3(local.x * radii.x, local.y * radii.y, local.z * radii.z).normalized;
                return Vector3.Scale(objectNormal, scale).normalized;
            }
            Color AsColor(Vector3 n) => new Color(n.x * 0.5f + 0.5f, n.y * 0.5f + 0.5f, n.z * 0.5f + 0.5f);

            foreach (var (u, v, name) in new[] { (0.78125f, 0.5f, "右寄り"), (0.5f, 0.546875f, "上寄り"), (0.3f, 0.48f, "左下寄り"), (0.5f, 0.5f, "中央") })
            {
                Vector2 p = PixelPosition(u, v, halfHeight);
                Color32 actual = At(image, u, v);
                AssertShaded(actual, AsColor(Correct(p)), $"{name} の法線", 0.05f);
                Color shaded = Shaded(actual);
                // 色を −1〜1 の向きへ戻すと、長さはほぼ 1 です（画素ごとに normalize したため）。
                var decoded = new Vector3(shaded.r * 2f - 1f, shaded.g * 2f - 1f, shaded.b * 2f - 1f);
                Assert.That(decoded.magnitude, Is.EqualTo(1f).Within(0.06f), $"{name} の長さ");
            }
            // 右寄りの点では、間違った向きとは大きく違う色になります。
            Vector2 right = PixelPosition(0.78125f, 0.5f, halfHeight);
            Color wrong = AsColor(Wrong(right));
            Color measured = Shaded(At(image, 0.78125f, 0.5f));
            Assert.That(Mathf.Abs(measured.r - wrong.r) + Mathf.Abs(measured.b - wrong.b), Is.GreaterThan(0.4f),
                $"モデル行列を掛けただけの法線 {wrong} とは違う 実測 {measured}");
            Assert.That(Wrong(right).x, Is.GreaterThan(Correct(right).x + 0.5f), "単純に拡大した法線は横へ倒れすぎる");

            // 回転も加えます。ローカルの法線のままでは色が合わず、ワールドへ移した法線だけが一致します。
            Quaternion rotation = Quaternion.Euler(25f, 40f, 0f);
            shape.rotation = rotation;
            yield return Frames();
            image = Read(camera);
            // 視線 (x, y, z) を物の座標へ戻し、Σ (q / 半径)² = 1 を解いて手前の交点を求めます。
            Vector3 Divide(Vector3 a, Vector3 b) => new Vector3(a.x / b.x, a.y / b.y, a.z / b.z);
            (Vector3 world, Vector3 local) Rotated(Vector2 p)
            {
                Quaternion inverse = Quaternion.Inverse(rotation);
                Vector3 origin = inverse * new Vector3(p.x, p.y, 0f);
                Vector3 direction = inverse * Vector3.forward;
                Vector3 o = Divide(origin, radii), d = Divide(direction, radii);
                float a = d.sqrMagnitude, b = Vector3.Dot(o, d), c = o.sqrMagnitude - 1f;
                Assert.That(b * b - a * c, Is.GreaterThan(0f), $"{p} は楕円体の内側");
                float z = (-b - Mathf.Sqrt(b * b - a * c)) / a;
                Vector3 q = origin + direction * z;
                Vector3 gradient = Divide(Divide(q, radii), radii);
                // 戻り値は、ワールドの正しい法線と、メッシュに書かれたローカル法線です。
                return ((rotation * gradient).normalized, Divide(q, radii).normalized);
            }
            float largestLocalGap = 0f;
            foreach (var (u, v) in new[] { (0.5f, 0.5f), (0.65f, 0.5f), (0.35f, 0.5f), (0.5f, 0.54f), (0.5f, 0.46f) })
            {
                (Vector3 world, Vector3 local) = Rotated(PixelPosition(u, v, halfHeight));
                Color32 actual = At(image, u, v);
                AssertShaded(actual, AsColor(world), $"回転した楕円体 ({u}, {v}) の法線", 0.05f);
                Color shaded = Shaded(actual);
                var decoded = new Vector3(shaded.r * 2f - 1f, shaded.g * 2f - 1f, shaded.b * 2f - 1f);
                Assert.That(decoded.magnitude, Is.EqualTo(1f).Within(0.06f), $"回転した楕円体 ({u}, {v}) の長さ");
                largestLocalGap = Mathf.Max(largestLocalGap, (decoded - local).magnitude);
            }
            Assert.That(largestLocalGap, Is.GreaterThan(0.5f), "ローカル法線をそのまま出した色とは違う");
        }

        [UnityTest] public IEnumerator RD04_拡散反射は光に向く面ほど明るく裏側は黒になる()
        {
            var helper = Helper();
            Light light = DirectionalLight(Vector3.back);
            Material material = NewMaterial(helper, R04.ShadingMode.Diffuse, 0f, 0.5f);
            resources.Add(material);
            (Camera camera, _) = SphereCamera(material, Vector3.one, 0.5f);

            Color Expected(float u, float v, Vector3 toLight) =>
                ShadingAlbedo * Mathf.Clamp01(Vector3.Dot(SphereNormal(u, v), toLight));

            yield return Frames();
            Texture2D image = Read(camera);
            // 光がカメラ側から来ると、正面の中央が一番明るく、まわりへ行くほど cos に沿って暗くなります。
            AssertShaded(At(image, 0.5f, 0.5f), Expected(0.5f, 0.5f, Vector3.back), "正面の中央");
            AssertShaded(At(image, 0.8f, 0.5f), Expected(0.8f, 0.5f, Vector3.back), "右寄り");
            AssertShaded(At(image, 0.2f, 0.5f), Expected(0.2f, 0.5f, Vector3.back), "左寄り");
            AssertShaded(At(image, 0.5f, 0.85f), Expected(0.5f, 0.85f, Vector3.back), "上寄り");
            Assert.That(At(image, 0.5f, 0.5f).r, Is.GreaterThan(At(image, 0.8f, 0.5f).r), "中央の方が明るい");

            // 光を右 (+X) から当てると、左半分は裏側になり完全に黒 (0, 0, 0) です。
            light.transform.rotation = Quaternion.LookRotation(Vector3.left);
            yield return Frames();
            image = Read(camera);
            foreach (float u in new[] { 0.2f, 0.3f, 0.45f })
            {
                Color32 back = At(image, u, 0.5f);
                Assert.That(back.r + back.g + back.b, Is.LessThanOrEqualTo(3), $"u = {u} は裏側で黒 実測 {back}");
            }
            AssertShaded(At(image, 0.8f, 0.5f), Expected(0.8f, 0.5f, Vector3.right), "光に向く右寄り");
            AssertShaded(At(image, 0.95f, 0.5f), Expected(0.95f, 0.5f, Vector3.right), "右端ほど明るい");
            Assert.That(At(image, 0.95f, 0.5f).r, Is.GreaterThan(At(image, 0.7f, 0.5f).r));
        }

        [UnityTest] public IEnumerator RD04_金属度で拡散が消え滑らかさでハイライトが集まる()
        {
            var helper = Helper();
            DirectionalLight(Vector3.back);
            Material material = NewMaterial(helper, R04.ShadingMode.BlinnPhong, 0f, 0.5f);
            resources.Add(material);
            (Camera camera, _) = SphereCamera(material, Vector3.one, 0.5f);
            Vector3 center = SphereNormal(0.5f, 0.5f), side = SphereNormal(0.8f, 0.5f), near = SphereNormal(0.7f, 0.5f);

            IEnumerator Render(R04.ShadingMode mode, float metallic, float smoothness, Texture2D[] output)
            {
                R04.Rendering04Scene.SetShadingMode(material, mode);
                material.SetFloat("_Metallic", metallic);
                material.SetFloat("_Smoothness", smoothness);
                yield return Frames();
                output[0] = Read(camera);
            }
            var shot = new Texture2D[1];

            // Blinn-Phong：非金属は地の色の拡散が残り、金属は拡散が消えて鏡面の色が地の色になります。
            yield return Render(R04.ShadingMode.BlinnPhong, 0f, 0.5f, shot);
            AssertShaded(At(shot[0], 0.5f, 0.5f), BlinnPhong(center, 0f, 0.5f), "BlinnPhong 非金属の中央");
            AssertShaded(At(shot[0], 0.8f, 0.5f), BlinnPhong(side, 0f, 0.5f), "BlinnPhong 非金属の横");
            yield return Render(R04.ShadingMode.BlinnPhong, 1f, 0.5f, shot);
            AssertShaded(At(shot[0], 0.5f, 0.5f), BlinnPhong(center, 1f, 0.5f), "BlinnPhong 金属の中央は地の色");
            Color32 metalSide = At(shot[0], 0.8f, 0.5f);
            Assert.That(metalSide.r + metalSide.g + metalSide.b, Is.LessThan(12), $"金属は拡散が消える 実測 {metalSide}");

            // 金属度 0.5：[Gamma] なので Linear では GammaToLinearSpace(0.5)、約 0.214 として届きます。
            // 横の点は拡散だけなので、拡散の割合 (OneMinusReflectivityMetallic) がそのまま表れます。
            yield return Render(R04.ShadingMode.BlinnPhong, 0.5f, 0.5f, shot);
            AssertShaded(At(shot[0], 0.5f, 0.5f), BlinnPhong(center, 0.5f, 0.5f), "BlinnPhong 金属度 0.5 の中央");
            AssertShaded(At(shot[0], 0.8f, 0.5f), BlinnPhong(side, 0.5f, 0.5f), "BlinnPhong 金属度 0.5 の横");
            yield return Render(R04.ShadingMode.PBR, 0.5f, 0.2f, shot);
            AssertShaded(At(shot[0], 0.5f, 0.5f), Pbr(center, 0.5f, 0.2f), "PBR 金属度 0.5 の中央");
            AssertShaded(At(shot[0], 0.8f, 0.5f), Pbr(side, 0.5f, 0.2f), "PBR 金属度 0.5 の横");

            // PBR（URP の BRDF）：粗い面 (0.2) で中央の色を式どおりに確かめます。
            yield return Render(R04.ShadingMode.PBR, 0f, 0.2f, shot);
            AssertShaded(At(shot[0], 0.5f, 0.5f), Pbr(center, 0f, 0.2f), "PBR 非金属の中央");
            AssertShaded(At(shot[0], 0.8f, 0.5f), Pbr(side, 0f, 0.2f), "PBR 非金属の横");
            yield return Render(R04.ShadingMode.PBR, 1f, 0.2f, shot);
            Color32 metalCenter = At(shot[0], 0.5f, 0.5f);
            AssertShaded(metalCenter, Pbr(center, 1f, 0.2f), "PBR 金属の中央");
            // 金属の反射は地の色を帯びます（赤 > 緑 > 青 の順がそのまま残る）。
            Assert.That(metalCenter.r, Is.GreaterThan(metalCenter.g));
            Assert.That(metalCenter.g, Is.GreaterThan(metalCenter.b));
            Color32 roughNear = At(shot[0], 0.7f, 0.5f);
            AssertShaded(roughNear, Pbr(near, 1f, 0.2f), "PBR 金属・粗いときの中央寄り");

            // 滑らかにすると、ハイライトは中央に集まって明るくなり、少し外れた場所は暗くなります。
            yield return Render(R04.ShadingMode.PBR, 1f, 0.8f, shot);
            Color32 smoothCenter = At(shot[0], 0.5f, 0.5f);
            Color32 smoothNear = At(shot[0], 0.7f, 0.5f);
            Assert.That(Mathf.Min(smoothCenter.r, Mathf.Min(smoothCenter.g, smoothCenter.b)), Is.GreaterThan(240),
                $"滑らかな金属の中央は強く光る 実測 {smoothCenter}");
            Assert.That(smoothNear.r + smoothNear.g + smoothNear.b, Is.LessThan((roughNear.r + roughNear.g + roughNear.b) / 2),
                $"外れた場所は粗いとき {roughNear} より暗い 実測 {smoothNear}");
            AssertShaded(smoothNear, Pbr(near, 1f, 0.8f), "PBR 金属・滑らかなときの中央寄り", 0.05f);
            Assert.That(Pbr(near, 1f, 0.8f).r, Is.LessThan(Pbr(near, 1f, 0.2f).r), "式でも外れた場所は暗くなる");
        }

        [UnityTest] public IEnumerator RD04_斜めの光ではハイライトがハーフベクトルの向きに出る()
        {
            var helper = Helper();
            Vector3 toLight = new Vector3(1f, 0f, -1f).normalized;
            DirectionalLight(toLight);
            // 金属は拡散が 0 なので、色はハイライトだけになります。
            Material material = NewMaterial(helper, R04.ShadingMode.BlinnPhong, 1f, 0.5f);
            resources.Add(material);
            (Camera camera, _) = SphereCamera(material, Vector3.one, 0.5f);

            // 半径 0.5 の球では、法線が n の点は画面の u = 0.5 + n.x / 2 にあります。
            Vector3 halfVector = (toLight + Vector3.back).normalized;
            float atHalf = 0.5f + halfVector.x * 0.5f;
            float atLight = 0.5f + toLight.x * 0.5f;

            yield return Frames();
            Texture2D image = Read(camera);
            foreach (float u in new[] { atHalf, atLight })
            {
                AssertShaded(At(image, u, 0.5f), BlinnPhong(SphereNormal(u, 0.5f), 1f, 0.5f, toLight), $"斜め光の金属 u = {u}", 0.05f);
            }
            int Brightness(float u) { Color32 c = At(image, u, 0.5f); return c.r + c.g + c.b; }
            Assert.That(Brightness(atHalf), Is.GreaterThan(Brightness(atLight) + 150), "ピークは N = L ではなく N = H の側");
            Assert.That(Brightness(atHalf), Is.GreaterThan(Brightness(atHalf - 0.1f)), "N = H より内側は暗い");
            Assert.That(Brightness(atHalf), Is.GreaterThan(Brightness(atHalf + 0.1f)), "N = H より外側は暗い");

            // 滑らかさ 0（指数 1）でも、dot(N, L) <= 0 の側には鏡面反射を出しません。
            // この点は dot(N, H) が正なので、裏側の判定がないと光ってしまいます。
            Vector3 behind = SphereNormal(0.1f, 0.5f);
            Assert.That(Vector3.Dot(behind, toLight), Is.LessThan(0f));
            Assert.That(Vector3.Dot(behind, halfVector), Is.GreaterThan(0.1f));
            material.SetFloat("_Smoothness", 0f);
            yield return Frames();
            image = Read(camera);
            Assert.That(Brightness(0.1f), Is.LessThanOrEqualTo(3), $"裏側の鏡面反射は 0 実測 {At(image, 0.1f, 0.5f)}");

            // 非金属では、同じ斜めの光で拡散と鏡面の合計が式どおりになります。
            material.SetFloat("_Metallic", 0f);
            material.SetFloat("_Smoothness", 0.5f);
            yield return Frames();
            image = Read(camera);
            foreach (float u in new[] { 0.3f, atHalf, atLight })
            {
                AssertShaded(At(image, u, 0.5f), BlinnPhong(SphereNormal(u, 0.5f), 0f, 0.5f, toLight), $"斜め光の非金属 u = {u}", 0.05f);
            }
        }

        [UnityTest] public IEnumerator RD04_シーンは設定を反映し作った物だけを破棄する()
        {
            var scene = R04.Rendering04Scene.Create(R04.ShadingMode.Diffuse, 0.25f, 0.7f);
            yield return null;
            var owned = new List<Object>(scene.OwnedResources);
            Assert.That(owned, Has.Count.EqualTo(2), "マテリアルとアルベドの画像");
            Assert.That(RenderSettings.sun, Is.SameAs(scene.MainLight));
            Assert.That(scene.MainLight.type, Is.EqualTo(LightType.Directional));
            foreach (Renderer shape in new[] { scene.SphereRenderer, scene.EllipsoidRenderer, scene.CubeRenderer })
                Assert.That(shape.sharedMaterial, Is.SameAs(scene.SurfaceMaterial));
            Assert.That(scene.EllipsoidRenderer.transform.localScale, Is.EqualTo(scene.nonUniformScale));
            Assert.That(scene.SurfaceMaterial.IsKeywordEnabled("_SHADINGMODE_DIFFUSE"), Is.True);
            Assert.That(scene.SurfaceMaterial.GetFloat("_Smoothness"), Is.EqualTo(0.7f).Within(1e-5f));

            scene.shadingMode = R04.ShadingMode.Normals;
            scene.metallic = 1f;
            scene.lightDirection = new Vector3(10f, 120f, 0f);
            scene.nonUniformScale = new Vector3(2.5f, 0.5f, 1f);
            scene.lightIntensity = 1.5f;
            scene.ApplySettings();
            Assert.That(scene.SurfaceMaterial.IsKeywordEnabled("_SHADINGMODE_NORMALS"), Is.True);
            Assert.That(scene.SurfaceMaterial.IsKeywordEnabled("_SHADINGMODE_DIFFUSE"), Is.False);
            Assert.That(scene.SurfaceMaterial.GetFloat("_Metallic"), Is.EqualTo(1f).Within(1e-5f));
            Assert.That(Quaternion.Angle(scene.MainLight.transform.localRotation, Quaternion.Euler(10f, 120f, 0f)), Is.LessThan(0.01f));
            Assert.That(scene.MainLight.intensity, Is.EqualTo(1.5f));
            Assert.That(scene.EllipsoidRenderer.transform.localScale, Is.EqualTo(new Vector3(2.5f, 0.5f, 1f)));

            // 渡したアルベドの画像は使うだけで、破棄しません。空に戻すと自作の画像に戻ります。
            Texture2D albedo = (Texture2D)scene.SurfaceMaterial.GetTexture("_MainTex");
            var external = new Texture2D(4, 4);
            resources.Add(external);
            scene.albedoTexture = external;
            scene.ApplySettings();
            Assert.That(scene.SurfaceMaterial.GetTexture("_MainTex"), Is.SameAs(external));
            scene.albedoTexture = null;
            scene.ApplySettings();
            Assert.That(scene.SurfaceMaterial.GetTexture("_MainTex"), Is.SameAs(albedo));
            scene.albedoTexture = external;
            scene.ApplySettings();

            Object.DestroyImmediate(scene.gameObject);
            yield return null;
            foreach (Object resource in owned) Assert.That(resource == null, Is.True, "作った物は破棄される");
            Assert.That(external != null, Is.True, "渡された画像は残る");
            Assert.That(RenderSettings.sun == null, Is.True, "破棄した光は sun から外す");

            var withAlbedo = R04.Rendering04Scene.Create(albedoTexture: external);
            resources.Add(withAlbedo.gameObject);
            yield return null;
            Assert.That(withAlbedo.OwnedResources, Has.Count.EqualTo(1), "マテリアルだけを作る");
        }
    }
}
