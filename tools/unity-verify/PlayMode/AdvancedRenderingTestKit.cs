using System;
using System.Collections;
using System.Collections.Generic;
using UnityEditor;
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.Rendering.Universal;
using Object = UnityEngine.Object;

namespace UnityVerify
{
    // Advanced Rendering 第1〜3回のテストが共通で使う部品です。
    // 作った物・変えた設定を覚えておき、TearDown で消す・戻すところまでを受け持ちます。
    // 画面は色の空間の変換をしない画像に描くので、シェーダーが出した値をそのまま読みます（Gamma でも Linear でも同じ読み方）。
    public sealed class AdvancedRenderingTestKit
    {
        readonly List<Object> resources = new List<Object>();
        bool previousAsync;
        bool previousFog;
        AmbientMode previousAmbientMode;
        Color previousAmbientLight;
        SphericalHarmonicsL2 previousProbe;
        Light previousSun;
        // Rendering Path を変えた Universal Renderer アセットと、変える前の値です。読んだのと同じアセットへ戻します。
        UniversalRendererData changedRenderer;
        RenderingMode previousPath;

        public void SetUp()
        {
            previousAsync = ShaderUtil.allowAsyncCompilation;
            ShaderUtil.allowAsyncCompilation = false;
            previousFog = RenderSettings.fog;
            RenderSettings.fog = false;
            previousAmbientMode = RenderSettings.ambientMode;
            previousAmbientLight = RenderSettings.ambientLight;
            previousProbe = RenderSettings.ambientProbe;
            previousSun = RenderSettings.sun;
            // まわりの光（環境光）を 0 にして、画面の明るさを「直接の光」だけにします。
            RenderSettings.ambientMode = AmbientMode.Flat;
            RenderSettings.ambientLight = Color.black;
            RenderSettings.ambientProbe = new SphericalHarmonicsL2();
        }

        public IEnumerator TearDown()
        {
            foreach (Object resource in resources)
            {
                if (resource != null) Object.Destroy(resource);
            }
            resources.Clear();
            if (changedRenderer != null)
            {
                changedRenderer.renderingMode = previousPath;
                changedRenderer.SetDirty();
                changedRenderer = null;
            }
            yield return null;
            RenderSettings.fog = previousFog;
            RenderSettings.ambientMode = previousAmbientMode;
            RenderSettings.ambientLight = previousAmbientLight;
            RenderSettings.ambientProbe = previousProbe;
            RenderSettings.sun = previousSun;
            ShaderUtil.allowAsyncCompilation = previousAsync;
        }

        public T Track<T>(T resource) where T : Object
        {
            resources.Add(resource);
            return resource;
        }

        // 場面のコンポーネントが作った物も、消す物の一覧に入れます（止めたまま付けた部品は OnDestroy が呼ばれないことがあるため）。
        public void TrackAll(IEnumerable<Object> owned)
        {
            foreach (Object resource in owned) resources.Add(resource);
        }

        // ---- URP の設定 -----------------------------------------------------------------------------------

        static UniversalRenderPipelineAsset Pipeline => (UniversalRenderPipelineAsset)GraphicsSettings.currentRenderPipeline;

        // カメラが使う既定の Universal Renderer アセットです（Rendering Path はここにあります）。
        static UniversalRendererData RendererData
        {
            get
            {
                using var serialized = new SerializedObject(Pipeline);
                int index = serialized.FindProperty("m_DefaultRendererIndex").intValue;
                return (UniversalRendererData)serialized.FindProperty("m_RendererDataList").GetArrayElementAtIndex(index).objectReferenceValue;
            }
        }

        // Rendering Path を変えます。最初に読んだ値を覚え、TearDown で同じアセットへ戻します。
        public void SetPath(RenderingMode path)
        {
            UniversalRendererData data = changedRenderer != null ? changedRenderer : RendererData;
            if (changedRenderer == null)
            {
                changedRenderer = data;
                previousPath = data.renderingMode;
            }
            data.renderingMode = path;
            data.SetDirty();
        }

        // ---- 場面づくり ----------------------------------------------------------------------------------

        public Camera NewCamera(int size, Vector3 position, Quaternion rotation, float fieldOfView = 60f, float orthographicSize = 0f)
        {
            var camera = Track(new GameObject("Advanced Rendering test camera")).AddComponent<Camera>();
            camera.transform.SetPositionAndRotation(position, rotation);
            camera.fieldOfView = fieldOfView;
            if (orthographicSize > 0f)
            {
                camera.orthographic = true;
                camera.orthographicSize = orthographicSize;
            }
            camera.nearClipPlane = 0.05f;
            camera.farClipPlane = 40f;
            camera.clearFlags = CameraClearFlags.SolidColor;
            camera.backgroundColor = Color.black;
            camera.allowHDR = false;
            camera.allowMSAA = false;
            camera.GetUniversalAdditionalCameraData().renderPostProcessing = false;
            var target = Track(new RenderTexture(size, size, 24, RenderTextureFormat.ARGB32, RenderTextureReadWrite.Linear));
            target.Create();
            camera.targetTexture = target;
            camera.enabled = false;
            return camera;
        }

        public Light NewLight(Vector3 euler, bool shadows, float intensity = 1f)
        {
            var light = Track(new GameObject("Advanced Rendering test light")).AddComponent<Light>();
            light.type = LightType.Directional;
            light.transform.rotation = Quaternion.Euler(euler);
            light.color = Color.white;
            light.intensity = intensity;
            light.shadows = shadows ? LightShadows.Hard : LightShadows.None;
            RenderSettings.sun = light;
            return light;
        }

        public GameObject NewPrimitive(PrimitiveType type, Material material, Vector3 position, Vector3 scale, bool castShadows = false)
        {
            GameObject created = Track(GameObject.CreatePrimitive(type));
            created.transform.position = position;
            created.transform.localScale = scale;
            Object.DestroyImmediate(created.GetComponent<Collider>());
            var renderer = created.GetComponent<Renderer>();
            renderer.sharedMaterial = material;
            renderer.shadowCastingMode = castShadows ? ShadowCastingMode.On : ShadowCastingMode.Off;
            return created;
        }

        // 画面を描いて読み取ります。キーワードの組み合わせを初めて使う描画は正しい色にならないことがあるので、
        // 1回描いてから、もう1回描いた画面を読みます（Rendering の検証と同じ手順）。
        public IEnumerator Render(Camera camera, Action<Texture2D> done)
        {
            for (int i = 0; i < 3; i++) yield return null;
            camera.Render();
            yield return null;
            camera.Render();
            RenderTexture target = camera.targetTexture;
            var previous = RenderTexture.active;
            var image = Track(new Texture2D(target.width, target.height, TextureFormat.RGBA32, false, true));
            RenderTexture.active = target;
            image.ReadPixels(new Rect(0, 0, target.width, target.height), 0, 0, false);
            image.Apply();
            RenderTexture.active = previous;
            done(image);
        }

        // ---- 画面の読み方 ---------------------------------------------------------------------------------

        public static float Luminance(Color c) => 0.2126f * c.r + 0.7152f * c.g + 0.0722f * c.b;

        public static Vector2Int Pixel(Camera camera, Vector3 world)
        {
            Vector3 viewport = camera.WorldToViewportPoint(world);
            RenderTexture target = camera.targetTexture;
            return new Vector2Int(Mathf.FloorToInt(viewport.x * target.width), Mathf.FloorToInt(viewport.y * target.height));
        }

        // 点のまわり (2 × half + 1) 四方の明るさの平均です。
        public static float LuminanceAround(Texture2D image, Vector2Int pixel, int half)
        {
            float sum = 0f;
            int count = 0;
            for (int y = pixel.y - half; y <= pixel.y + half; y++)
            {
                for (int x = pixel.x - half; x <= pixel.x + half; x++)
                {
                    sum += Luminance(image.GetPixel(x, y));
                    count++;
                }
            }
            return sum / count;
        }

        public static int CountPixels(Texture2D image, Func<Color, bool> predicate)
        {
            int count = 0;
            foreach (Color c in image.GetPixels())
            {
                if (predicate(c)) count++;
            }
            return count;
        }

        public static float MaxDifference(Texture2D a, Texture2D b)
        {
            Color[] pa = a.GetPixels(), pb = b.GetPixels();
            float worst = 0f;
            for (int i = 0; i < pa.Length; i++)
            {
                worst = Mathf.Max(worst, Mathf.Abs(pa[i].r - pb[i].r), Mathf.Abs(pa[i].g - pb[i].g), Mathf.Abs(pa[i].b - pb[i].b));
            }
            return worst;
        }

        public static float MeanDifference(Texture2D a, Texture2D b)
        {
            Color[] pa = a.GetPixels(), pb = b.GetPixels();
            float sum = 0f;
            for (int i = 0; i < pa.Length; i++)
            {
                sum += Mathf.Abs(pa[i].r - pb[i].r) + Mathf.Abs(pa[i].g - pb[i].g) + Mathf.Abs(pa[i].b - pb[i].b);
            }
            return sum / (pa.Length * 3);
        }

        // 2枚の画面で、どれかの色が limit より大きく違う画素の割合です。
        public static float DifferentFraction(Texture2D a, Texture2D b, float limit)
        {
            Color[] pa = a.GetPixels(), pb = b.GetPixels();
            int count = 0;
            for (int i = 0; i < pa.Length; i++)
            {
                if (Mathf.Abs(pa[i].r - pb[i].r) > limit || Mathf.Abs(pa[i].g - pb[i].g) > limit || Mathf.Abs(pa[i].b - pb[i].b) > limit) count++;
            }
            return count / (float)pa.Length;
        }

        // inside が真の画素が上下左右でつながったかたまりを数えます。minPixels より小さいかたまりは数えません
        // （線が集まる角にできる、数画素の切れ端を除くため）。
        public static int CountRegions(Texture2D image, Func<Color, bool> inside, int minPixels)
        {
            int width = image.width, height = image.height;
            Color[] pixels = image.GetPixels();
            var visited = new bool[pixels.Length];
            var stack = new Stack<int>();
            int regions = 0;
            for (int start = 0; start < pixels.Length; start++)
            {
                if (visited[start] || !inside(pixels[start])) continue;
                int size = 0;
                visited[start] = true;
                stack.Push(start);
                while (stack.Count > 0)
                {
                    int index = stack.Pop();
                    size++;
                    int x = index % width, y = index / width;
                    void Visit(int nx, int ny)
                    {
                        if (nx < 0 || ny < 0 || nx >= width || ny >= height) return;
                        int next = ny * width + nx;
                        if (visited[next] || !inside(pixels[next])) return;
                        visited[next] = true;
                        stack.Push(next);
                    }
                    Visit(x + 1, y);
                    Visit(x - 1, y);
                    Visit(x, y + 1);
                    Visit(x, y - 1);
                }
                if (size >= minPixels) regions++;
            }
            return regions;
        }

        // 1行の中で、x から左右に続く「暗い画素」の数です（線の幅を測ります）。
        public static int DarkRun(Texture2D image, int x, int y, float threshold)
        {
            if (Luminance(image.GetPixel(x, y)) >= threshold) return 0;
            int left = x, right = x;
            while (left > 0 && Luminance(image.GetPixel(left - 1, y)) < threshold) left--;
            while (right < image.width - 1 && Luminance(image.GetPixel(right + 1, y)) < threshold) right++;
            return right - left + 1;
        }

        // どこも同じ高さ（0〜1）の、小さな高さの画像です。8 ビットの画像では 0.5 ちょうどを表せない（128 / 255 になる）ので、
        // 小数のまま持てる形式で作ります。
        public Texture2D ConstantHeights(float height)
        {
            var texture = Track(new Texture2D(4, 4, TextureFormat.RGBAFloat, false, true)
            {
                name = "Constant heights",
                wrapMode = TextureWrapMode.Repeat,
                filterMode = FilterMode.Bilinear,
            });
            var pixels = new Color[16];
            for (int i = 0; i < pixels.Length; i++) pixels[i] = new Color(height, height, height, 1f);
            texture.SetPixels(pixels);
            texture.Apply(false);
            return texture;
        }
    }
}
