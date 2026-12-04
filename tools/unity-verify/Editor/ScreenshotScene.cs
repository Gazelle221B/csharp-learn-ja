using System;
using System.Reflection;
using UnityEditor;
using UnityEngine;
using Object = UnityEngine.Object;

namespace UnityVerify
{
    internal static class ScreenshotScene
    {
        internal const string Generated = "Assets/UnityVerify/Generated";

        internal static Camera Camera(Vector3 position, Vector3 target, float size)
        {
            var camera = new GameObject("Main Camera").AddComponent<Camera>();
            camera.tag = "MainCamera";
            camera.transform.SetPositionAndRotation(position, Quaternion.LookRotation(target - position));
            camera.orthographic = true;
            camera.orthographicSize = size;
            camera.nearClipPlane = 0.05f;
            camera.clearFlags = CameraClearFlags.SolidColor;
            camera.backgroundColor = new Color32(36, 46, 65, 255);
            return camera;
        }

        internal static Light Light(Vector3 eulerAngles)
        {
            var light = new GameObject("Directional Light").AddComponent<Light>();
            light.type = LightType.Directional;
            light.transform.rotation = Quaternion.Euler(eulerAngles);
            light.shadows = LightShadows.Soft;
            RenderSettings.sun = light;
            return light;
        }

        internal static Material Material(string shaderName, string assetName)
        {
            var shader = Shader.Find(shaderName);
            if (!shader) throw new InvalidOperationException($"Shader not found: {shaderName}");
            var path = $"{Generated}/{assetName}.mat";
            var material = AssetDatabase.LoadAssetAtPath<Material>(path);
            if (!material)
            {
                material = new Material(shader);
                AssetDatabase.CreateAsset(material, path);
            }
            else
            {
                material.shader = shader;
            }
            return material;
        }

        internal static Mesh PrimitiveMesh(PrimitiveType type)
        {
            var primitive = GameObject.CreatePrimitive(type);
            var mesh = primitive.GetComponent<MeshFilter>().sharedMesh;
            Object.DestroyImmediate(primitive);
            return mesh;
        }

        internal static Transform PointPrefab(Material material = null)
        {
            const string folder = "Assets/Prefabs";
            if (!AssetDatabase.IsValidFolder(folder)) AssetDatabase.CreateFolder("Assets", "Prefabs");
            var point = GameObject.CreatePrimitive(PrimitiveType.Cube);
            point.name = "Point";
            Object.DestroyImmediate(point.GetComponent<BoxCollider>());
            if (material) point.GetComponent<MeshRenderer>().sharedMaterial = material;
            var prefab = PrefabUtility.SaveAsPrefabAsset(point, folder + "/Point.prefab");
            Object.DestroyImmediate(point);
            return prefab.transform;
        }

        internal static void Set(MonoBehaviour component, string name, object value)
        {
            var field = component.GetType().GetField(name, BindingFlags.Instance | BindingFlags.NonPublic)
                ?? throw new MissingFieldException(component.GetType().FullName, name);
            field.SetValue(component, value);
        }
    }
}
