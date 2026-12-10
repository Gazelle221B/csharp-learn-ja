// Adapted from Jasper Flick, Catlike Coding Rendering 17. Code license: MIT-0.
using System;
using System.Collections.Generic;
using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEngine;
using UnityEngine.Rendering;
using Object = UnityEngine.Object;

namespace CSharpLearn.Rendering.MixedLighting.Editor
{
    // 第17回の場面を、混ぜ方（Mixed Lighting の Lighting Mode）だけを変えた3つのシーンに作って焼きます。
    // Baked Indirect：間接光だけを焼き、影はすべて実行中に描きます。
    // Shadowmask：間接光と「主光源から見て影かどうか」（影マスク）を焼きます。Distance Shadowmask は、この焼き方のまま
    //             Quality の設定で選ぶ、影の距離の内側だけ実行中の影を使う方式です。
    // Subtractive：直接の光も影もすべて焼き、動く物の影だけを実行中に描いて、焼いた光から引きます。
    public static class MixedLightingSceneBuilder
    {
        public const string DefaultFolder = "Assets/Rendering17Generated";

        public static readonly MixedLightingMode[] Modes =
        {
            MixedLightingMode.IndirectOnly,
            MixedLightingMode.Shadowmask,
            MixedLightingMode.Subtractive,
        };

        public static string SceneName(MixedLightingMode mode) => mode switch
        {
            MixedLightingMode.IndirectOnly => "BakedIndirect.unity",
            MixedLightingMode.Shadowmask => "Shadowmask.unity",
            _ => "Subtractive.unity",
        };

        [MenuItem("Rendering/17 Mixed Lighting/Build and Bake Scenes")]
        static void BuildAndBakeFromMenu()
        {
            if (!EditorSceneManager.SaveCurrentModifiedScenesIfUserWantsTo()) return;
            string last = null;
            foreach (MixedLightingMode mode in Modes) last = BuildAndBake(DefaultFolder, mode);
            Debug.Log($"Rendering 17: 3つのシーンを {DefaultFolder} に作りました。今は {last} を開いています。");
        }

        // 1つの混ぜ方で場面を作って焼き、保存したシーンのパスを返します。
        public static string BuildAndBake(string folder, MixedLightingMode mode)
        {
            string sceneName = SceneName(mode);
            string resources = folder + "/" + sceneName.Replace(".unity", " Materials");
            CreateFolder(resources);
            var scene = EditorSceneManager.NewScene(NewSceneSetup.EmptyScene, NewSceneMode.Single);

            var cameraObject = new GameObject("Main Camera", typeof(Camera));
            cameraObject.tag = "MainCamera";
            cameraObject.transform.SetPositionAndRotation(Rendering17Scene.CameraPosition, Quaternion.Euler(Rendering17Scene.CameraEuler));
            cameraObject.GetComponent<Camera>().fieldOfView = 60f;

            RenderSettings.skybox = null;
            RenderSettings.ambientMode = AmbientMode.Flat;
            RenderSettings.ambientLight = Rendering17Scene.AmbientColor;
            RenderSettings.defaultReflectionMode = DefaultReflectionMode.Custom;
            RenderSettings.customReflectionTexture = null;
            RenderSettings.fog = false;
            // Subtractive で、動く物の影の中を、この色より暗くしません。
            RenderSettings.subtractiveShadowColor = Rendering17Scene.SubtractiveShadowColor;

            var root = new GameObject("Rendering 17");
            root.SetActive(false);
            var controller = root.AddComponent<Rendering17Scene>();
            controller.BakedMode = mode;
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

            LightingSettings lighting = LoadOrCreate(folder + "/" + sceneName.Replace(".unity", " Lighting.asset"));
            lighting.bakedGI = true;
            lighting.realtimeGI = false;
            // ここが3つのシーンで違う、ただ1つの設定です。
            lighting.mixedBakeMode = mode;
            lighting.directionalityMode = LightmapsMode.NonDirectional;
            lighting.lightmapper = LightingSettings.Lightmapper.UnityComputeGPU;
            lighting.lightmapResolution = 6f;
            lighting.lightmapMaxSize = 512;
            lighting.lightmapPadding = 2;
            lighting.lightmapCompression = LightmapCompression.None;
            lighting.directSampleCount = 16;
            lighting.indirectSampleCount = 64;
            lighting.environmentSampleCount = 32;
            lighting.maxBounces = 2;
            lighting.ao = false;
            EditorUtility.SetDirty(lighting);
            Lightmapping.lightingSettings = lighting;

            string scenePath = folder + "/" + sceneName;
            EditorSceneManager.SaveScene(scene, scenePath);
            AssetDatabase.SaveAssets();
            if (!Lightmapping.Bake()) throw new InvalidOperationException("光を焼けませんでした。");
            if (LightmapSettings.lightmaps.Length == 0) throw new InvalidOperationException("ライトマップが1枚もできませんでした。");
            EditorSceneManager.SaveScene(scene);
            AssetDatabase.SaveAssets();
            Debug.Log($"Rendering 17 ({mode}): {LightmapSettings.lightmaps.Length} 枚のライトマップを焼きました。" +
                $"影マスク {(LightmapSettings.lightmaps[0].shadowMask != null ? "あり" : "なし")}。");
            return scenePath;
        }

        static LightingSettings LoadOrCreate(string path)
        {
            var lighting = AssetDatabase.LoadAssetAtPath<LightingSettings>(path);
            if (lighting == null)
            {
                lighting = new LightingSettings { name = "Lighting" };
                AssetDatabase.CreateAsset(lighting, path);
            }
            return lighting;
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
