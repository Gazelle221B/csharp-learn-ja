using System;
using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEngine;
using UnityEngine.Rendering;

namespace CSharpLearn.CustomSRP.PostProcessing.Editor
{
    public static class PostProcessingSceneBuilder
    {
        const string Folder = "Assets/CustomSRP11Generated";
        public const string ScenePath = Folder + "/PostProcessing.unity";

        [MenuItem("Custom SRP/11 Build and bake example")]
        static void BuildFromMenu()
        {
            if (EditorSceneManager.SaveCurrentModifiedScenesIfUserWantsTo()) BuildAndBake();
        }

        public static void BuildAndBake()
        {
            var previousDefault = GraphicsSettings.defaultRenderPipeline;
            var previousQuality = QualitySettings.renderPipeline;
            bool previousBatcher = GraphicsSettings.useScriptableRenderPipelineBatching;
            var previousFeatures = SupportedRenderingFeatures.active;
            var pipeline = ScriptableObject.CreateInstance<CustomRenderPipelineAsset>();
            try
            {
                GraphicsSettings.defaultRenderPipeline = pipeline;
                QualitySettings.renderPipeline = pipeline;
                if (!AssetDatabase.IsValidFolder(Folder)) AssetDatabase.CreateFolder("Assets", "CustomSRP11Generated");
                var scene = EditorSceneManager.NewScene(NewSceneSetup.EmptyScene, NewSceneMode.Single);
                var controller = new GameObject("Post processing example").AddComponent<CustomSRPScene>();
                var camera = new GameObject("Camera").AddComponent<Camera>();
                camera.transform.position = new Vector3(8, 8, -12);
                camera.transform.LookAt(new Vector3(0, 0.8f, 0));
                camera.orthographic = true;
                camera.orthographicSize = 5.4f;
                camera.nearClipPlane = 0.1f;
                camera.farClipPlane = 50;
                camera.clearFlags = CameraClearFlags.SolidColor;
                camera.backgroundColor = new Color(0.012f, 0.018f, 0.03f);
                controller.SceneCamera = camera;
                const string postPath = Folder + "/PostFX.asset";
                var post = AssetDatabase.LoadAssetAtPath<PostFXSettings>(postPath);
                if (post == null)
                {
                    post = ScriptableObject.CreateInstance<PostFXSettings>();
                    post.Shader = Shader.Find("Hidden/Custom SRP/11 Post FX");
                    AssetDatabase.CreateAsset(post, postPath);
                }
                pipeline.PostFX = post;
                controller.PostFXSettings = post;
                RenderSettings.skybox = null;
                RenderSettings.ambientMode = AmbientMode.Flat;
                RenderSettings.ambientLight = new Color(0.035f, 0.035f, 0.045f);
                RenderSettings.ambientIntensity = 0.2f;
                Make("Ground", PrimitiveType.Cube, new Vector3(0, -0.2f, 0), new Vector3(12, 0.3f, 9), new Color(0.65f, 0.65f, 0.65f));
                Make("Wall", PrimitiveType.Cube, new Vector3(0, 1.4f, 3), new Vector3(12, 3.2f, 0.2f), new Color(0.65f, 0.65f, 0.65f));
                for (int z = 0; z < 3; z++)
                    for (int x = 0; x < 5; x++)
                    {
                        var sphere = Make("Sphere " + x + " " + z, PrimitiveType.Sphere,
                            new Vector3(-4 + x * 2, 0.5f, -2 + z * 2), Vector3.one,
                            new Color(0.75f, 0.75f, 0.75f), false);
                        sphere.GetComponent<Renderer>().sharedMaterial.SetFloat("_Smoothness", 0.25f + z * 0.25f);
                    }
                var point = CreateLight("Warm point", LightType.Point, new Vector3(-2.5f, 2.2f, -0.4f),
                    new Color(1, 0.32f, 0.08f), 9, 6);
                var spot = CreateLight("Cool spot", LightType.Spot, new Vector3(2.7f, 4.5f, -0.5f),
                    new Color(0.08f, 0.45f, 1), 18, 8);
                spot.transform.LookAt(new Vector3(2.2f, 0, 0.5f));
                spot.spotAngle = 70;
                spot.innerSpotAngle = 35;
                MakeLamp(point.transform.position, new Color(3, 0.6f, 0.08f));
                MakeLamp(spot.transform.position, new Color(0.08f, 1.2f, 3));
                var probes = new GameObject("Light Probe Group").AddComponent<LightProbeGroup>();
                probes.probePositions = new[] {
                    new Vector3(-4, 0.4f, -2), new Vector3(0, 0.4f, -2), new Vector3(4, 0.4f, -2),
                    new Vector3(-4, 0.4f, 2), new Vector3(0, 0.4f, 2), new Vector3(4, 0.4f, 2),
                    new Vector3(-4, 2, -2), new Vector3(4, 2, -2), new Vector3(-4, 2, 2), new Vector3(4, 2, 2)
                };
                var lighting = new LightingSettings {
                    bakedGI = true, realtimeGI = false, mixedBakeMode = MixedLightingMode.Shadowmask,
                    lightmapper = LightingSettings.Lightmapper.ProgressiveCPU,
                    lightmapResolution = 8, lightmapMaxSize = 512,
                    directionalityMode = LightmapsMode.NonDirectional,
                    lightmapCompression = LightmapCompression.None,
                    directSampleCount = 32, indirectSampleCount = 32, environmentSampleCount = 16, maxBounces = 2
                };
                string settingsPath = Folder + "/Lighting.asset";
                var saved = AssetDatabase.LoadAssetAtPath<LightingSettings>(settingsPath);
                if (saved == null) AssetDatabase.CreateAsset(lighting, settingsPath);
                else
                {
                    EditorUtility.CopySerialized(lighting, saved);
                    UnityEngine.Object.DestroyImmediate(lighting);
                    lighting = saved;
                }
                Lightmapping.lightingSettings = lighting;
                EditorSceneManager.SaveScene(scene, ScenePath);
                AssetDatabase.SaveAssets();
                if (!Lightmapping.Bake()) throw new InvalidOperationException("Custom SRP 11 bake failed.");
                EditorSceneManager.SaveScene(scene);
                AssetDatabase.SaveAssets();
                Debug.Log("Custom SRP 11 baked " + LightmapSettings.lightmaps.Length + " lightmaps.");
            }
            finally
            {
                GraphicsSettings.defaultRenderPipeline = previousDefault;
                QualitySettings.renderPipeline = previousQuality;
                GraphicsSettings.useScriptableRenderPipelineBatching = previousBatcher;
                SupportedRenderingFeatures.active = previousFeatures;
                UnityEngine.Object.DestroyImmediate(pipeline);
            }
        }

        static Light CreateLight(string name, LightType type, Vector3 position, Color color, float intensity, float range)
        {
            var light = new GameObject(name).AddComponent<Light>();
            light.type = type;
            light.transform.position = position;
            light.color = color;
            light.intensity = intensity;
            light.range = range;
            light.lightmapBakeType = LightmapBakeType.Mixed;
            light.shadows = LightShadows.Soft;
            light.shadowNormalBias = 1f;
            return light;
        }

        static void MakeLamp(Vector3 position, Color color)
        {
            var lamp = Make("Lamp " + color, PrimitiveType.Sphere, position, Vector3.one * 0.4f, Color.black, false);
            lamp.GetComponent<Renderer>().sharedMaterial.SetColor("_EmissionColor", color);
        }

        static GameObject Make(string name, PrimitiveType type, Vector3 position, Vector3 scale, Color color, bool bake = true)
        {
            var item = GameObject.CreatePrimitive(type);
            item.name = name;
            item.transform.position = position;
            item.transform.localScale = scale;
            string path = Folder + "/" + name + ".mat";
            var material = AssetDatabase.LoadAssetAtPath<Material>(path);
            if (material == null)
            {
                material = new Material(Shader.Find("Custom SRP/11 Lit"));
                AssetDatabase.CreateAsset(material, path);
            }
            material.SetColor("_BaseColor", color);
            material.SetColor("_EmissionColor", Color.black);
            material.SetFloat("_Smoothness", 0.35f);
            material.globalIlluminationFlags = MaterialGlobalIlluminationFlags.None;
            CustomShaderGUI.SynchronizeLightmapping(material);
            EditorUtility.SetDirty(material);
            var renderer = item.GetComponent<MeshRenderer>();
            renderer.sharedMaterial = material;
            renderer.lightProbeUsage = LightProbeUsage.BlendProbes;
            if (bake)
            {
                GameObjectUtility.SetStaticEditorFlags(item, StaticEditorFlags.ContributeGI);
                renderer.receiveGI = ReceiveGI.Lightmaps;
            }
            return item;
        }
    }
}
