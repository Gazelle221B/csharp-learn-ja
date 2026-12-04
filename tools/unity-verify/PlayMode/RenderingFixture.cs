using System;
using System.Collections;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Reflection;
using NUnit.Framework;
using UnityEditor;
using UnityEngine;
using UnityEngine.Rendering;
using Object = UnityEngine.Object;

namespace UnityVerify
{
    public partial class 描画テスト
    {
        private const int Width = 640;
        private const int Height = 360;
        private readonly List<Object> resources = new();
        private Color previousAmbientLight;
        private AmbientMode previousAmbientMode;
        private Light previousSun;

        [SetUp]
        public void 環境を準備する()
        {
            previousAmbientLight = RenderSettings.ambientLight;
            previousAmbientMode = RenderSettings.ambientMode;
            previousSun = RenderSettings.sun;
            RenderSettings.ambientMode = AmbientMode.Flat;
            RenderSettings.ambientLight = new Color(0.2f, 0.2f, 0.2f);
            Assert.That(SystemInfo.graphicsDeviceType, Is.Not.EqualTo(GraphicsDeviceType.Null),
                "GPU を使用できません。グラフィックスを有効にして Unity を起動してください。");
        }

        [TearDown]
        public void 環境を片付ける()
        {
            // GPUGraph と Fractal の OnDisable が描画用バッファを解放する。
            foreach (var instance in resources.OfType<GameObject>().Reverse())
            {
                if (instance != null) Object.DestroyImmediate(instance);
            }
            foreach (var resource in resources)
            {
                if (resource != null) Object.DestroyImmediate(resource);
            }
            resources.Clear();
            RenderSettings.ambientMode = previousAmbientMode;
            RenderSettings.ambientLight = previousAmbientLight;
            RenderSettings.sun = previousSun;
        }

        private GameObject CreateObject(string name)
        {
            var instance = new GameObject(name);
            resources.Add(instance);
            return instance;
        }

        private GameObject CreatePrimitive(PrimitiveType type)
        {
            var instance = GameObject.CreatePrimitive(type);
            resources.Add(instance);
            Object.DestroyImmediate(instance.GetComponent<Collider>());
            return instance;
        }

        private Material CreateMaterial(string shaderName)
        {
            var shader = Shader.Find(shaderName);
            Assert.That(shader, Is.Not.Null, $"シェーダー「{shaderName}」が見つかりません。");
            Assert.That(shader.isSupported, Is.True, $"シェーダー「{shaderName}」を GPU で使用できません。");
            var material = new Material(shader);
            resources.Add(material);
            return material;
        }

        private static T LoadAsset<T>(string assetPath) where T : Object
        {
            var asset = AssetDatabase.LoadAssetAtPath<T>(assetPath);
            Assert.That(asset, Is.Not.Null, $"アセット「{assetPath}」が見つかりません。");
            return asset;
        }

        private Camera CreateCamera(Vector3 position, Vector3 target, float orthographicSize)
        {
            var camera = CreateObject("検証カメラ").AddComponent<Camera>();
            camera.transform.SetPositionAndRotation(position, Quaternion.LookRotation(target - position));
            camera.orthographic = true;
            camera.orthographicSize = orthographicSize;
            camera.nearClipPlane = 0.05f;
            camera.farClipPlane = 40f;
            camera.clearFlags = CameraClearFlags.SolidColor;
            camera.backgroundColor = new Color32(16, 24, 44, 255);
            camera.allowHDR = false;
            camera.allowMSAA = false;
            var texture = new RenderTexture(Width, Height, 24, RenderTextureFormat.ARGB32);
            texture.Create();
            resources.Add(texture);
            camera.targetTexture = texture;
            return camera;
        }

        private Light CreateLight(Vector3 eulerAngles)
        {
            var light = CreateObject("検証用の平行光源").AddComponent<Light>();
            light.type = LightType.Directional;
            light.transform.rotation = Quaternion.Euler(eulerAngles);
            light.intensity = 1f;
            light.shadows = LightShadows.Hard;
            RenderSettings.sun = light;
            return light;
        }

        private static void SetField(object target, string fieldName, object value)
        {
            var field = target.GetType().GetField(fieldName, BindingFlags.Instance | BindingFlags.NonPublic);
            Assert.That(field, Is.Not.Null, $"教材の設定項目「{fieldName}」が見つかりません。");
            field.SetValue(target, value);
        }

        private static IEnumerator WaitForRendering()
        {
            // 有効なカメラに通常の描画ループで描かせる。Editor のバッチモードでは
            // WaitForEndOfFrame が使えないため、次のフレームで前の描画を読み込む。
            for (var frame = 0; frame < 4; frame++) yield return null;
        }

        private static Color32[] Capture(Camera camera, string fileName = null)
        {
            var previousTarget = RenderTexture.active;
            var image = new Texture2D(Width, Height, TextureFormat.RGB24, false);
            try
            {
                RenderTexture.active = camera.targetTexture;
                image.ReadPixels(new Rect(0, 0, Width, Height), 0, 0, false);
                if (fileName != null)
                {
                    var directory = Environment.GetEnvironmentVariable("UNITY_SHOTS_DIR");
                    Assert.That(directory, Is.Not.Null.And.Not.Empty, "PNG の保存先が設定されていません。");
                    Directory.CreateDirectory(directory);
                    File.WriteAllBytes(Path.Combine(directory, Path.ChangeExtension(fileName, ".png")),
                        image.EncodeToPNG());
                }
                return image.GetPixels32();
            }
            finally
            {
                RenderTexture.active = previousTarget;
                Object.DestroyImmediate(image);
            }
        }

        private static bool IsForeground(Color32 pixel, Color32 background) =>
            Mathf.Abs(pixel.r - background.r) + Mathf.Abs(pixel.g - background.g) +
            Mathf.Abs(pixel.b - background.b) > 24;

        private static void AssertRendered(Color32[] pixels, int minimum = 300)
        {
            var count = pixels.Count(pixel => IsForeground(pixel, pixels[0]));
            Assert.That(count, Is.GreaterThanOrEqualTo(minimum),
                $"背景以外の描画が不足しています。実測 {count} ピクセル、必要 {minimum} ピクセル。");
        }
    }
}
