using System;
using System.Collections.Generic;
using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEngine;
using UnityEngine.Rendering;

namespace CSharpLearn.CustomSRP.BakedLight.Editor
{
    public static class BakedLightSceneBuilder
    {
        public const string ScenePath = "Assets/CustomSRP05Generated/BakedRoom.unity";
        const string Folder = "Assets/CustomSRP05Generated";

        // The example replaces the open scene, so offer to save unsaved changes first.
        [MenuItem("Custom SRP/05 Build and bake example")]
        static void BuildAndBakeFromMenu()
        {
            if (EditorSceneManager.SaveCurrentModifiedScenesIfUserWantsTo()) BuildAndBake();
        }

        public static void BuildAndBake()
        {
            if (!AssetDatabase.IsValidFolder(Folder)) AssetDatabase.CreateFolder("Assets", "CustomSRP05Generated");
            var previousDefault = GraphicsSettings.defaultRenderPipeline;
            var previousQuality = QualitySettings.renderPipeline;
            bool previousBatcher = GraphicsSettings.useScriptableRenderPipelineBatching;
            var previousFeatures = SupportedRenderingFeatures.active;
            var pipeline = ScriptableObject.CreateInstance<CustomRenderPipelineAsset>();
            try
            {
                GraphicsSettings.defaultRenderPipeline = pipeline;
                QualitySettings.renderPipeline = pipeline;
                SupportedRenderingFeatures.active = new SupportedRenderingFeatures {
                    defaultMixedLightingModes = SupportedRenderingFeatures.LightmapMixedBakeModes.IndirectOnly,
                    mixedLightingModes = SupportedRenderingFeatures.LightmapMixedBakeModes.IndirectOnly,
                    lightmapBakeTypes = LightmapBakeType.Baked | LightmapBakeType.Mixed | LightmapBakeType.Realtime,
                    lightmapsModes = LightmapsMode.NonDirectional,
                    lightProbeProxyVolumes = true
                };
                var scene = EditorSceneManager.NewScene(NewSceneSetup.EmptyScene, NewSceneMode.Single);
                var controller = new GameObject("Baked light example").AddComponent<CustomSRPScene>();
                controller.UseBakedScene = true;
                var camera = new GameObject("Camera").AddComponent<Camera>();
                camera.transform.position = new Vector3(8, 7, -11);
                camera.transform.LookAt(new Vector3(0, 1, 0));
                camera.orthographic = true;
                camera.orthographicSize = 5.7f;
                camera.nearClipPlane = 0.1f;
                camera.farClipPlane = 50;
                controller.SceneCamera = camera;
                RenderSettings.ambientMode = AmbientMode.Flat;
                RenderSettings.ambientLight = new Color(0.06f, 0.07f, 0.09f);
                RenderSettings.ambientIntensity = 0.35f;
                RenderSettings.skybox = null;
                var sun = new GameObject("Mixed directional light").AddComponent<Light>();
                sun.type = LightType.Directional;
                sun.transform.rotation = Quaternion.Euler(48, -30, 0);
                sun.intensity = 1.1f;
                sun.shadows = LightShadows.Soft;
                sun.lightmapBakeType = LightmapBakeType.Mixed;
                controller.RealtimeSun = sun;

                Make("Ground", PrimitiveType.Cube, new Vector3(0, -0.2f, 0), new Vector3(10, 0.3f, 8), new Color(0.24f, 0.55f, 0.28f));
                Make("Back wall", PrimitiveType.Cube, new Vector3(0, 1.4f, 2), new Vector3(4.4f, 3.2f, 0.25f), new Color(0.78f, 0.78f, 0.72f));
                Make("Left wall", PrimitiveType.Cube, new Vector3(-2.1f, 1.4f, 0), new Vector3(0.25f, 3.2f, 4.2f), new Color(0.75f, 0.68f, 0.55f));
                Make("Right wall", PrimitiveType.Cube, new Vector3(2.1f, 1.4f, 0), new Vector3(0.25f, 3.2f, 4.2f), new Color(0.65f, 0.72f, 0.8f));
                Make("Roof", PrimitiveType.Cube, new Vector3(0, 3, 0), new Vector3(4.4f, 0.22f, 4.2f), new Color(0.8f, 0.8f, 0.75f));
                Make("Outside box", PrimitiveType.Cube, new Vector3(3.3f, 0.55f, 2.8f), new Vector3(1.1f, 1.3f, 1.1f), new Color(0.65f, 0.33f, 0.2f));
                Make("Inside sphere", PrimitiveType.Sphere, new Vector3(0.8f, 0.55f, -0.7f), Vector3.one * 1.1f, new Color(0.8f, 0.8f, 0.8f), false);
                Make("Outside sphere", PrimitiveType.Sphere, new Vector3(-3.2f, 0.55f, -1.5f), Vector3.one * 1.1f, new Color(0.8f, 0.8f, 0.8f), false);
                var longBox = Make("Large dynamic object", PrimitiveType.Cube, new Vector3(0, 0.8f, -1.9f),
                    new Vector3(3.1f, 0.25f, 0.3f), new Color(0.85f, 0.85f, 0.85f), false);
                longBox.AddComponent<LightProbeProxyVolume>();
                longBox.GetComponent<Renderer>().lightProbeUsage = LightProbeUsage.UseProxyVolume;
                var emitter = Make("Emissive cube", PrimitiveType.Cube, new Vector3(-1.2f, 0.25f, 0.7f), Vector3.one * 0.55f, new Color(0.7f, 0.3f, 0.08f));
                var emission = emitter.GetComponent<Renderer>().sharedMaterial;
                emission.SetColor("_EmissionColor", new Color(5, 1.2f, 0.2f));
                emission.globalIlluminationFlags = MaterialGlobalIlluminationFlags.BakedEmissive;
                EditorUtility.SetDirty(emission);

                var positions = new List<Vector3>();
                foreach (float y in new[] { 0.35f, 1.3f, 2.5f })
                    foreach (float z in new[] { -2.7f, -1.4f, 0.2f, 1.5f })
                        foreach (float x in new[] { -3.5f, -1.6f, 0f, 1.6f, 3.5f })
                            positions.Add(new Vector3(x, y, z));
                var group = new GameObject("Light Probe Group").AddComponent<LightProbeGroup>();
                group.probePositions = positions.ToArray();
                controller.ProbeMarkers = new GameObject("Probe markers");
                string ringPath = Folder + "/Probe position ring.mat";
                var ringMaterial = AssetDatabase.LoadAssetAtPath<Material>(ringPath);
                if (ringMaterial == null)
                {
                    ringMaterial = new Material(Shader.Find("Custom SRP/05 Unlit"));
                    AssetDatabase.CreateAsset(ringMaterial, ringPath);
                }
                ringMaterial.SetColor("_BaseColor", new Color(0.35f, 0.4f, 0.46f));
                EditorUtility.SetDirty(ringMaterial);
                foreach (Vector3 position in positions)
                {
                    var marker = GameObject.CreatePrimitive(PrimitiveType.Sphere);
                    marker.name = "Probe position";
                    marker.transform.SetParent(controller.ProbeMarkers.transform, false);
                    marker.transform.position = position;
                    marker.transform.localScale = Vector3.one * 0.11f;
                    marker.GetComponent<Renderer>().shadowCastingMode = ShadowCastingMode.Off;
                    // The ring marks location only. The center keeps the sampled baked color.
                    var ring = new GameObject("Probe position ring").AddComponent<LineRenderer>();
                    ring.transform.SetParent(controller.ProbeMarkers.transform, false);
                    ring.transform.position = position;
                    ring.transform.rotation = camera.transform.rotation;
                    ring.useWorldSpace = false;
                    ring.loop = true;
                    ring.positionCount = 24;
                    ring.widthMultiplier = 0.012f;
                    ring.sharedMaterial = ringMaterial;
                    ring.shadowCastingMode = ShadowCastingMode.Off;
                    ring.receiveShadows = false;
                    ring.lightProbeUsage = LightProbeUsage.Off;
                    for (int i = 0; i < ring.positionCount; i++)
                    {
                        float angle = i * 2f * Mathf.PI / ring.positionCount;
                        ring.SetPosition(i, new Vector3(Mathf.Cos(angle), Mathf.Sin(angle), 0) * 0.085f);
                    }
                }
                controller.ProbeMarkers.SetActive(false);

                var lighting = new LightingSettings {
                    bakedGI = true,
                    realtimeGI = false,
                    mixedBakeMode = MixedLightingMode.IndirectOnly,
                    // The Windows verification scene uses CPU baking to avoid an OpenCL device dependency.
                    // Readers can choose Progressive GPU for this custom pipeline.
                    lightmapper = LightingSettings.Lightmapper.ProgressiveCPU,
                    lightmapResolution = 12,
                    lightmapMaxSize = 512,
                    directionalityMode = LightmapsMode.NonDirectional,
                    lightmapCompression = LightmapCompression.None,
                    directSampleCount = 32,
                    indirectSampleCount = 64,
                    environmentSampleCount = 32,
                    maxBounces = 3
                };
                var savedLighting = AssetDatabase.LoadAssetAtPath<LightingSettings>(Folder + "/Lighting.asset");
                if (savedLighting == null) AssetDatabase.CreateAsset(lighting, Folder + "/Lighting.asset");
                else
                {
                    EditorUtility.CopySerialized(lighting, savedLighting);
                    UnityEngine.Object.DestroyImmediate(lighting);
                    lighting = savedLighting;
                }
                Lightmapping.lightingSettings = lighting;
                EditorSceneManager.SaveScene(scene, ScenePath);
                AssetDatabase.SaveAssets();
                if (!Lightmapping.Bake()) throw new InvalidOperationException("Custom SRP 05 light bake failed.");
                if (LightmapSettings.lightmaps.Length == 0 || LightmapSettings.lightProbes == null ||
                    LightmapSettings.lightProbes.count == 0)
                    throw new InvalidOperationException("Custom SRP 05 bake produced no lightmaps or probes.");
                EditorSceneManager.SaveScene(scene);
                AssetDatabase.SaveAssets();
                Debug.Log("Custom SRP 05 baked " + LightmapSettings.lightmaps.Length + " lightmaps and " +
                    LightmapSettings.lightProbes.count + " probes.");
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

        static GameObject Make(string name, PrimitiveType type, Vector3 position, Vector3 scale, Color color, bool contribute = true)
        {
            var item = GameObject.CreatePrimitive(type);
            item.name = name;
            item.transform.position = position;
            item.transform.localScale = scale;
            string materialPath = Folder + "/" + name + ".mat";
            var material = AssetDatabase.LoadAssetAtPath<Material>(materialPath);
            if (material == null)
            {
                material = new Material(Shader.Find("Custom SRP/05 Lit"));
                AssetDatabase.CreateAsset(material, materialPath);
            }
            material.SetColor("_EmissionColor", Color.black);
            material.globalIlluminationFlags = MaterialGlobalIlluminationFlags.None;
            material.SetColor("_BaseColor", color);
            material.SetFloat("_Smoothness", 0.3f);
            CustomShaderGUI.SynchronizeLightmapping(material);
            EditorUtility.SetDirty(material);
            var renderer = item.GetComponent<MeshRenderer>();
            renderer.sharedMaterial = material;
            renderer.lightProbeUsage = LightProbeUsage.BlendProbes;
            if (contribute)
            {
                GameObjectUtility.SetStaticEditorFlags(item, StaticEditorFlags.ContributeGI);
                renderer.receiveGI = ReceiveGI.Lightmaps;
                renderer.scaleInLightmap = 2f;
            }
            return item;
        }
    }
}
