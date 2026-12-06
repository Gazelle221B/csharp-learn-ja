using System.Collections.Generic;
using System.IO;
using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEngine;
using UnityEngine.Rendering;

namespace CSharpLearn.CustomSRP.ComplexMaps.Editor
{
    public static class ComplexMapsSceneBuilder
    {
        public const string ScenePath = "Assets/CustomSRP08Generated/ComplexMaps.unity";
        const string Folder = "Assets/CustomSRP08Generated";
        const int TextureSize = 128;

        [MenuItem("Custom SRP/08 Build example")]
        static void BuildFromMenu()
        {
            if (EditorSceneManager.SaveCurrentModifiedScenesIfUserWantsTo()) Build();
        }

        public static void BuildAndBake() => Build();

        public static void Build()
        {
            if (!AssetDatabase.IsValidFolder(Folder)) AssetDatabase.CreateFolder("Assets", "CustomSRP08Generated");
            Texture2D baseMap = MakeTexture("Base", (u, v) => {
                bool circuit = Circuit(u, v);
                return circuit ? new Color(0.78f, 0.48f, 0.1f) : new Color(0.12f, 0.44f, 0.48f);
            }, false);
            Texture2D mask = MakeTexture("Mask", (u, v) => Circuit(u, v)
                ? new Color(1, 0.6f, 0, 1) : new Color(0, 1, 1, 0.45f), true);
            Texture2D detail = MakeTexture("Detail", (u, v) => {
                float grain = 0.5f + 0.4f * Mathf.Sin(u * 8 * Mathf.PI) * Mathf.Sin(v * 8 * Mathf.PI);
                return new Color(grain, 0.5f, 1 - grain, 1);
            }, true, false, true);
            Texture2D normals = MakeTexture("Normal", (u, v) => EncodeNormal(
                new Vector3(0.65f * Mathf.Sin(u * 16 * Mathf.PI),
                    0.65f * Mathf.Sin(v * 16 * Mathf.PI), 1).normalized), true, true);
            Texture2D detailNormals = MakeTexture("DetailNormal", (u, v) => EncodeNormal(
                new Vector3(0.5f * Mathf.Sin(u * 8 * Mathf.PI),
                    0.5f * Mathf.Cos(v * 8 * Mathf.PI), 1).normalized), true, true, true);
            var scene = EditorSceneManager.NewScene(NewSceneSetup.EmptyScene, NewSceneMode.Single);
            var controller = new GameObject("Complex maps example").AddComponent<CustomSRPScene>();
            var camera = new GameObject("Camera").AddComponent<Camera>();
            camera.transform.position = new Vector3(7.5f, 5.5f, -11);
            camera.transform.LookAt(new Vector3(0, 1.1f, 0));
            camera.orthographic = true;
            camera.orthographicSize = 4.6f;
            camera.nearClipPlane = 0.1f;
            camera.farClipPlane = 50;
            camera.clearFlags = CameraClearFlags.SolidColor;
            camera.backgroundColor = new Color(0.035f, 0.055f, 0.09f);
            controller.SceneCamera = camera;
            RenderSettings.ambientMode = AmbientMode.Flat;
            RenderSettings.ambientLight = new Color(0.24f, 0.28f, 0.36f);
            RenderSettings.ambientIntensity = 1;
            RenderSettings.skybox = null;
            var sun = new GameObject("Directional light").AddComponent<Light>();
            sun.type = LightType.Directional;
            sun.transform.rotation = Quaternion.Euler(48, -30, 0);
            sun.intensity = 1.2f;
            sun.shadows = LightShadows.Soft;
            controller.SceneLight = sun;
            var floor = MakeMaterial("Floor", new Color(0.19f, 0.23f, 0.3f));
            Make("Ground", PrimitiveType.Cube, new Vector3(0, -0.18f, 0), new Vector3(10, 0.3f, 6), floor);
            var materials = new List<Material>();
            for (int i = 0; i < 3; i++)
            {
                Material material = MakeMaterial("Surface" + i, Color.white);
                material.SetTexture("_BaseMap", baseMap);
                material.SetTexture("_MaskMap", mask);
                material.SetTexture("_DetailMap", detail);
                material.SetTexture("_NormalMap", normals);
                material.SetTexture("_DetailNormalMap", detailNormals);
                material.SetTextureScale("_BaseMap", Vector2.one * (i == 2 ? 2 : 1));
                material.SetTextureScale("_DetailMap", Vector2.one * 4);
                material.SetFloat("_Metallic", 1);
                material.SetFloat("_Smoothness", 0.8f);
                material.SetFloat("_DetailAlbedo", 0.35f);
                material.SetFloat("_DetailSmoothness", 0.5f);
                material.SetFloat("_NormalScale", 0.7f);
                material.SetFloat("_DetailNormalScale", 0.5f);
                materials.Add(material);
                float x = -2.6f + i * 2.6f;
                Make("Mapped sphere " + i, PrimitiveType.Sphere, new Vector3(x, 1, -0.8f), Vector3.one * 1.9f, material);
                GameObject panel = Make("Mapped panel " + i, PrimitiveType.Cube, new Vector3(x, 1.4f, 1.25f),
                    new Vector3(2.1f, 2.5f, 0.22f), material);
                panel.transform.rotation = Quaternion.Euler(0, -12, 0);
            }
            controller.SurfaceMaterials = materials.ToArray();
            controller.SetPresentation(0);
            foreach (Material material in materials) EditorUtility.SetDirty(material);
            AssetDatabase.SaveAssets();
            EditorSceneManager.SaveScene(scene, ScenePath);
        }

        static bool Circuit(float u, float v)
        {
            float x = Mathf.Repeat(u * 4, 1), y = Mathf.Repeat(v * 4, 1);
            return x < 0.16f || y < 0.16f || (x > 0.55f && x < 0.72f && y < 0.7f);
        }

        static Color EncodeNormal(Vector3 normal) => new Color(
            normal.x * 0.5f + 0.5f, normal.y * 0.5f + 0.5f, normal.z * 0.5f + 0.5f, 1);

        static Texture2D MakeTexture(string name, System.Func<float, float, Color> sample,
            bool linear, bool normal = false, bool fade = false)
        {
            string path = Folder + "/" + name + ".png";
            var texture = new Texture2D(TextureSize, TextureSize, TextureFormat.RGBA32, false, linear);
            var pixels = new Color[TextureSize * TextureSize];
            for (int y = 0; y < TextureSize; y++)
                for (int x = 0; x < TextureSize; x++)
                    pixels[y * TextureSize + x] = sample((x + 0.5f) / TextureSize, (y + 0.5f) / TextureSize);
            texture.SetPixels(pixels);
            texture.Apply();
            File.WriteAllBytes(path, texture.EncodeToPNG());
            Object.DestroyImmediate(texture);
            AssetDatabase.ImportAsset(path, ImportAssetOptions.ForceUpdate);
            var importer = (TextureImporter)AssetImporter.GetAtPath(path);
            importer.textureType = normal ? TextureImporterType.NormalMap : TextureImporterType.Default;
            importer.sRGBTexture = !linear;
            importer.textureCompression = TextureImporterCompression.Uncompressed;
            importer.mipmapEnabled = true;
            importer.fadeout = fade;
            importer.mipmapFadeDistanceStart = 1;
            importer.mipmapFadeDistanceEnd = 5;
            importer.filterMode = FilterMode.Trilinear;
            importer.wrapMode = TextureWrapMode.Repeat;
            importer.SaveAndReimport();
            return AssetDatabase.LoadAssetAtPath<Texture2D>(path);
        }

        static Material MakeMaterial(string name, Color color)
        {
            string path = Folder + "/" + name + ".mat";
            Material material = AssetDatabase.LoadAssetAtPath<Material>(path);
            if (material == null)
            {
                material = new Material(Shader.Find("Custom SRP/08 Lit"));
                AssetDatabase.CreateAsset(material, path);
            }
            material.SetColor("_BaseColor", color);
            material.enableInstancing = true;
            return material;
        }

        static GameObject Make(string name, PrimitiveType type, Vector3 position, Vector3 scale, Material material)
        {
            GameObject shape = GameObject.CreatePrimitive(type);
            shape.name = name;
            shape.transform.position = position;
            shape.transform.localScale = scale;
            shape.GetComponent<Renderer>().sharedMaterial = material;
            return shape;
        }
    }
}
