// Adapted from Jasper Flick, Catlike Coding Rendering 18. Code license: MIT-0.
using System;
using System.Collections.Generic;
using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEngine;
using UnityEngine.Rendering;
using Object = UnityEngine.Object;

namespace CSharpLearn.Rendering.RealtimeGI.Editor
{
    // 第18回の場面を新しいシーンに作り、リアルタイム GI（Enlighten）の下準備をします。
    // リアルタイム GI は、光がどの面からどの面へ跳ね返るかだけを前もって計算しておき、光の明るさは実行中に計算します。
    // そのため Lightmapping.Bake でも、焼いた光（Baked Global Illumination）は使わず、Realtime Global Illumination だけをオンにします。
    public static class RealtimeGISceneBuilder
    {
        public const string DefaultFolder = "Assets/Rendering18Generated";
        public const string SceneName = "RealtimeGI.unity";

        [MenuItem("Rendering/18 Realtime GI and LOD/Build and Precompute Scene")]
        static void BuildFromMenu()
        {
            if (EditorSceneManager.SaveCurrentModifiedScenesIfUserWantsTo()) BuildAndPrecompute(DefaultFolder);
        }

        public static string BuildAndPrecompute(string folder)
        {
            string resources = folder + "/Materials";
            CreateFolder(resources);
            var scene = EditorSceneManager.NewScene(NewSceneSetup.EmptyScene, NewSceneMode.Single);

            var cameraObject = new GameObject("Main Camera", typeof(Camera));
            cameraObject.tag = "MainCamera";
            cameraObject.transform.position = new Vector3(0f, 8.5f, -8f);
            cameraObject.transform.LookAt(new Vector3(0f, 0f, 0f));
            cameraObject.GetComponent<Camera>().fieldOfView = 50f;

            RenderSettings.skybox = null;
            RenderSettings.ambientMode = AmbientMode.Flat;
            RenderSettings.ambientLight = Rendering18Scene.AmbientColor;
            RenderSettings.defaultReflectionMode = DefaultReflectionMode.Custom;
            RenderSettings.customReflectionTexture = null;
            RenderSettings.fog = false;

            var root = new GameObject("Rendering 18");
            root.SetActive(false);
            var controller = root.AddComponent<Rendering18Scene>();
            controller.Build();
            root.SetActive(true);
            RenderSettings.sun = controller.MainLight;
            SaveResources(controller.OwnedResources, resources);
            controller.ReleaseOwnedResources();

            foreach (Renderer renderer in controller.StaticRenderers)
            {
                GameObjectUtility.SetStaticEditorFlags(renderer.gameObject, StaticEditorFlags.ContributeGI);
                ((MeshRenderer)renderer).receiveGI = ReceiveGI.Lightmaps;
            }

            var lighting = AssetDatabase.LoadAssetAtPath<LightingSettings>(folder + "/Lighting.asset");
            if (lighting == null)
            {
                lighting = new LightingSettings { name = "Lighting" };
                AssetDatabase.CreateAsset(lighting, folder + "/Lighting.asset");
            }
            lighting.bakedGI = false;
            lighting.realtimeGI = true;
            // リアルタイム GI のライトマップの細かさ（1 m あたりの画素の数）です。小さいほど速く、ぼやけます。
            lighting.indirectResolution = 4f;
            lighting.directionalityMode = LightmapsMode.NonDirectional;
            EditorUtility.SetDirty(lighting);
            Lightmapping.lightingSettings = lighting;

            string scenePath = folder + "/" + SceneName;
            EditorSceneManager.SaveScene(scene, scenePath);
            AssetDatabase.SaveAssets();
            if (!Lightmapping.Bake()) throw new InvalidOperationException("リアルタイム GI の下準備ができませんでした。");
            EditorSceneManager.SaveScene(scene);
            AssetDatabase.SaveAssets();
            Debug.Log($"Rendering 18: 床のリアルタイム GI のライトマップの番号 {controller.FloorRenderer.realtimeLightmapIndex}、" +
                $"ライトプローブ {LightmapSettings.lightProbes?.count ?? 0} 個。");
            return scenePath;
        }

        // 画像を先に、マテリアルを後に保存します（第16回と同じ）。
        static void SaveResources(IEnumerable<Object> resources, string folder)
        {
            foreach (Object resource in resources)
            {
                if (!(resource is Material)) Save(resource, folder + "/" + resource.name + ".asset");
            }
            foreach (Object resource in resources)
            {
                if (resource is Material) Save(resource, folder + "/" + resource.name + ".mat");
            }
        }

        static void Save(Object resource, string path)
        {
            AssetDatabase.DeleteAsset(path);
            AssetDatabase.CreateAsset(resource, path);
        }

        static void CreateFolder(string folder)
        {
            if (AssetDatabase.IsValidFolder(folder)) return;
            int slash = folder.LastIndexOf('/');
            CreateFolder(folder.Substring(0, slash));
            AssetDatabase.CreateFolder(folder.Substring(0, slash), folder.Substring(slash + 1));
        }
    }
}
