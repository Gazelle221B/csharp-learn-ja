// Adapted from Jasper Flick, Catlike Coding Rendering 16. Code license: MIT-0.
using System;
using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEngine;
using UnityEngine.Rendering;
using Object = UnityEngine.Object;

namespace CSharpLearn.Rendering.StaticLighting.Editor
{
    // 第16回の場面を新しいシーンに作り、保存して光を焼きます。
    // 焼いた光（ライトマップ）は、シーンと同じ名前のフォルダーに、LightingData.asset と画像として保存されます。
    public static class StaticLightingSceneBuilder
    {
        public const string DefaultFolder = "Assets/Rendering16Generated";
        public const string SceneName = "StaticLighting.unity";

        // 今開いているシーンを閉じて作り直すので、保存していない変更があれば先に聞きます。
        [MenuItem("Rendering/16 Static Lighting/Build and Bake Scene")]
        static void BuildAndBakeFromMenu()
        {
            if (EditorSceneManager.SaveCurrentModifiedScenesIfUserWantsTo()) BuildAndBake(DefaultFolder);
        }

        // 場面を作って焼き、保存したシーンのパスを返します。
        public static string BuildAndBake(string folder)
        {
            CreateFolder(folder);
            var scene = EditorSceneManager.NewScene(NewSceneSetup.EmptyScene, NewSceneMode.Single);

            var cameraObject = new GameObject("Main Camera", typeof(Camera));
            cameraObject.tag = "MainCamera";
            cameraObject.transform.position = new Vector3(0f, 8.5f, -8f);
            cameraObject.transform.LookAt(new Vector3(0f, 0f, 0.3f));
            cameraObject.GetComponent<Camera>().fieldOfView = 50f;

            // 環境光は弱い一色にします。空の画像（スカイボックス）は使わず、映り込みも空にします。
            RenderSettings.skybox = null;
            RenderSettings.ambientMode = AmbientMode.Flat;
            RenderSettings.ambientLight = Rendering16Scene.AmbientColor;
            RenderSettings.defaultReflectionMode = DefaultReflectionMode.Custom;
            RenderSettings.customReflectionTexture = null;
            RenderSettings.fog = false;

            var root = new GameObject("Rendering 16");
            root.SetActive(false);
            var controller = root.AddComponent<Rendering16Scene>();
            controller.Build();
            root.SetActive(true);
            RenderSettings.sun = controller.BakedLight;
            SaveResources(controller.OwnedResources, folder);
            controller.ReleaseOwnedResources();

            // Static の中の Contribute GI に印を付けた物だけが、光を焼くときに使われ、ライトマップを受け取ります。
            foreach (Renderer renderer in controller.StaticRenderers)
            {
                GameObjectUtility.SetStaticEditorFlags(renderer.gameObject, StaticEditorFlags.ContributeGI);
                ((MeshRenderer)renderer).receiveGI = ReceiveGI.Lightmaps;
            }

            LightingSettings lighting = CreateLightingSettings(folder);
            lighting.bakedGI = true;
            lighting.realtimeGI = false;
            lighting.mixedBakeMode = MixedLightingMode.IndirectOnly;
            lighting.directionalityMode = LightmapsMode.CombinedDirectional;
            ApplyQuickBakeSettings(lighting);
            EditorUtility.SetDirty(lighting);
            Lightmapping.lightingSettings = lighting;

            string scenePath = folder + "/" + SceneName;
            EditorSceneManager.SaveScene(scene, scenePath);
            AssetDatabase.SaveAssets();
            Bake();
            EditorSceneManager.SaveScene(scene);
            AssetDatabase.SaveAssets();
            Debug.Log($"Rendering 16: {LightmapSettings.lightmaps.Length} 枚のライトマップと " +
                $"{LightmapSettings.lightProbes.count} 個のライトプローブを焼きました。");
            return scenePath;
        }

        // 学習用に、小さく速く焼く設定です（1 m あたり 8 画素、跳ね返り 2 回、試す光線は少なめ）。
        // 本番の場面では、画素と光線を増やすほどきれいになり、焼く時間も長くなります。
        public static void ApplyQuickBakeSettings(LightingSettings lighting)
        {
            lighting.lightmapper = LightingSettings.Lightmapper.UnityComputeGPU;
            lighting.lightmapResolution = 8f;
            lighting.lightmapMaxSize = 512;
            lighting.lightmapPadding = 2;
            lighting.lightmapCompression = LightmapCompression.None;
            lighting.directSampleCount = 16;
            lighting.indirectSampleCount = 128;
            lighting.environmentSampleCount = 32;
            lighting.maxBounces = 2;
            lighting.ao = false;
        }

        public static void Bake()
        {
            // Bake は焼き終わるまで待ちます（BakeAsync は待ちません）。
            if (!Lightmapping.Bake()) throw new InvalidOperationException("光を焼けませんでした。");
            if (LightmapSettings.lightmaps.Length == 0)
                throw new InvalidOperationException("ライトマップが1枚もできませんでした。");
        }

        public static LightingSettings CreateLightingSettings(string folder)
        {
            string path = folder + "/Lighting.asset";
            var lighting = AssetDatabase.LoadAssetAtPath<LightingSettings>(path);
            if (lighting == null)
            {
                lighting = new LightingSettings { name = "Lighting" };
                AssetDatabase.CreateAsset(lighting, path);
            }
            return lighting;
        }

        // 実行中に作ったマテリアルと画像を、アセットとして保存します。保存しないと、シーンを開き直したときに消えます。
        // 画像を先に保存します。マテリアルを先に保存すると、まだアセットでない画像への参照が切れるからです。
        public static void SaveResources(System.Collections.Generic.IEnumerable<Object> resources, string folder)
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

        public static void CreateFolder(string folder)
        {
            if (AssetDatabase.IsValidFolder(folder)) return;
            int slash = folder.LastIndexOf('/');
            CreateFolder(folder.Substring(0, slash));
            AssetDatabase.CreateFolder(folder.Substring(0, slash), folder.Substring(slash + 1));
        }
    }
}
