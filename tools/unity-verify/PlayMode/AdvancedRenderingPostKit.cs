using System.Collections;
using System.Collections.Generic;
using UnityEditor;
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.Rendering.Universal;
using Object = UnityEngine.Object;

namespace UnityVerify
{
    // Advanced Rendering 第4回以降（画面全体に掛ける効果）のテストが使う部品です。
    // 第1〜3回と同じ AdvancedRenderingTestKit に、次の2つを足します。
    // ・Renderer Feature を、カメラが使う Universal Renderer アセットに一時的に足し、TearDown で外して消す（Rendering 第13・15回と同じ）。
    // ・URP アセットの HDR を一時的に変え、TearDown で、値を読んだのと同じアセットへ戻す。
    public sealed class AdvancedRenderingPostKit
    {
        public readonly AdvancedRenderingTestKit Kit = new AdvancedRenderingTestKit();
        readonly List<ScriptableRendererFeature> addedFeatures = new List<ScriptableRendererFeature>();
        UniversalRendererData featureRenderer;
        UniversalRenderPipelineAsset hdrPipeline;
        bool previousHdr;

        public void SetUp() => Kit.SetUp();

        public IEnumerator TearDown()
        {
            if (featureRenderer != null)
            {
                foreach (ScriptableRendererFeature feature in addedFeatures)
                {
                    featureRenderer.rendererFeatures.Remove(feature);
                    Object.DestroyImmediate(feature);
                }
                featureRenderer.SetDirty();
                featureRenderer = null;
            }
            addedFeatures.Clear();
            if (hdrPipeline != null)
            {
                hdrPipeline.supportsHDR = previousHdr;
                hdrPipeline = null;
            }
            yield return Kit.TearDown();
        }

        static UniversalRenderPipelineAsset Pipeline => (UniversalRenderPipelineAsset)GraphicsSettings.currentRenderPipeline;

        static UniversalRendererData DefaultRenderer
        {
            get
            {
                using var serialized = new SerializedObject(Pipeline);
                int index = serialized.FindProperty("m_DefaultRendererIndex").intValue;
                return (UniversalRendererData)serialized.FindProperty("m_RendererDataList").GetArrayElementAtIndex(index).objectReferenceValue;
            }
        }

        public T AddFeature<T>() where T : ScriptableRendererFeature
        {
            if (featureRenderer == null) featureRenderer = DefaultRenderer;
            var feature = ScriptableObject.CreateInstance<T>();
            feature.name = typeof(T).Name + " (test)";
            addedFeatures.Add(feature);
            featureRenderer.rendererFeatures.Add(feature);
            featureRenderer.SetDirty();
            return feature;
        }

        // URP アセットの HDR を変えます。最初に読んだ値を覚え、TearDown で同じアセットへ戻します。
        public void SetHdr(bool enabled)
        {
            if (hdrPipeline == null)
            {
                hdrPipeline = Pipeline;
                previousHdr = hdrPipeline.supportsHDR;
            }
            hdrPipeline.supportsHDR = enabled;
        }

        // 色の空間の変換をしない画像に描くカメラです。
        // URP 17.6 では、出力先の Render Texture があるカメラの途中の色の画像は、その Render Texture の形式を受け継ぎます
        // （UniversalRenderPipelineCore.cs の CreateRenderTextureDescriptor）。hdrTarget なら 1 より大きい値も持てる ARGBHalf に描き、
        // そうでなければ 1 で止まる ARGB32 に描きます。読み取るときは、どちらも 0〜1 に止めた値になります。
        public Camera NewCamera(int size, Vector3 position, Quaternion rotation, float fieldOfView = 60f, float orthographicSize = 0f, bool hdrTarget = true)
        {
            Camera camera = Kit.NewCamera(size, position, rotation, fieldOfView, orthographicSize);
            camera.allowHDR = true;
            if (hdrTarget) UseTarget(camera, RenderTextureFormat.ARGBHalf);
            return camera;
        }

        public void UseTarget(Camera camera, RenderTextureFormat format)
        {
            RenderTexture previous = camera.targetTexture;
            var target = Kit.Track(new RenderTexture(previous.width, previous.height, 24, format, RenderTextureReadWrite.Linear));
            target.Create();
            camera.targetTexture = target;
        }

        // 光を受けずに、決まった値で光る板（Unity の Quad。−Z の向きから見える）です。
        public GameObject NewQuad(Material material, Vector3 position, Vector2 size) =>
            Kit.NewPrimitive(PrimitiveType.Quad, material, position, new Vector3(size.x, size.y, 1f));

        public Material Unlit(Vector4 color, Texture texture = null)
        {
            var material = Kit.Track(new Material(Shader.Find("Universal Render Pipeline/Unlit")));
            material.SetVector("_BaseColor", color);
            if (texture != null) material.SetTexture("_BaseMap", texture);
            return material;
        }

        // 縦じまの画像です（白と黒が cell 画素ずつ）。ぼけると、しまの明るさの差が小さくなります。
        public Texture2D Stripes(int size, int cell)
        {
            var texture = Kit.Track(new Texture2D(size, size, TextureFormat.RGBA32, false, true)
            {
                name = "Stripes",
                wrapMode = TextureWrapMode.Clamp,
                filterMode = FilterMode.Point,
            });
            var pixels = new Color[size * size];
            for (int y = 0; y < size; y++)
            {
                for (int x = 0; x < size; x++) pixels[y * size + x] = (x / cell) % 2 == 0 ? Color.white : Color.black;
            }
            texture.SetPixels(pixels);
            texture.Apply(false);
            return texture;
        }

        // 長方形 [x0, x1) × [y0, y1) の明るさの、平均とばらつき（標準偏差）です。
        public static (float mean, float deviation) Stats(Texture2D image, int x0, int y0, int x1, int y1)
        {
            float sum = 0f, squares = 0f;
            int count = 0;
            for (int y = y0; y < y1; y++)
            {
                for (int x = x0; x < x1; x++)
                {
                    float l = AdvancedRenderingTestKit.Luminance(image.GetPixel(x, y));
                    sum += l;
                    squares += l * l;
                    count++;
                }
            }
            float mean = sum / count;
            return (mean, Mathf.Sqrt(Mathf.Max(0f, squares / count - mean * mean)));
        }
    }
}
