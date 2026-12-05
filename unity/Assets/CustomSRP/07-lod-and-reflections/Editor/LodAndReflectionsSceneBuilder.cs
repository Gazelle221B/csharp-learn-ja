using System;
using System.Collections.Generic;
using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEngine;
using UnityEngine.Rendering;

namespace CSharpLearn.CustomSRP.LodAndReflections.Editor
{
    public static class LodAndReflectionsSceneBuilder
    {
        public const string ScenePath = "Assets/CustomSRP07Generated/BakedRoom.unity";
        const string Folder = "Assets/CustomSRP07Generated";
        const int ReflectionPanelLayer = 31;

        // The example replaces the open scene, so offer to save unsaved changes first.
        [MenuItem("Custom SRP/07 Build and bake example")]
        static void BuildAndBakeFromMenu()
        {
            if (EditorSceneManager.SaveCurrentModifiedScenesIfUserWantsTo()) BuildAndBake();
        }

        public static void BuildAndBake()
        {
            if (!AssetDatabase.IsValidFolder(Folder)) AssetDatabase.CreateFolder("Assets", "CustomSRP07Generated");
            WithPipeline(BakeLighting);

            // A fresh pipeline for the reopened scene starts the probe's camera renders
            // after the lightmapper has released the lighting bake's render state.
            var scene = EditorSceneManager.OpenScene(ScenePath);
            WithPipeline(() => BakeReflection(scene));
        }

        static void WithPipeline(Action bake)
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
                bake();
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

        static void BakeLighting()
        {
            SupportedRenderingFeatures.active = new SupportedRenderingFeatures {
                defaultMixedLightingModes = SupportedRenderingFeatures.LightmapMixedBakeModes.Shadowmask,
                mixedLightingModes = SupportedRenderingFeatures.LightmapMixedBakeModes.Shadowmask,
                lightmapBakeTypes = LightmapBakeType.Baked | LightmapBakeType.Mixed | LightmapBakeType.Realtime,
                lightmapsModes = LightmapsMode.NonDirectional,
                lightProbeProxyVolumes = true
            };
            var scene = EditorSceneManager.NewScene(NewSceneSetup.EmptyScene, NewSceneMode.Single);
            var controller = new GameObject("Baked light example").AddComponent<CustomSRPScene>();
            var camera = new GameObject("Camera").AddComponent<Camera>();
            camera.transform.position = new Vector3(8, 7, -11);
            camera.transform.LookAt(new Vector3(0, 1, 0));
            camera.orthographic = true;
            camera.orthographicSize = 5.7f;
            camera.nearClipPlane = 0.1f;
            camera.farClipPlane = 50;
            camera.cullingMask &= ~(1 << ReflectionPanelLayer);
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
            controller.SceneLight = sun;

            Make("Ground", PrimitiveType.Cube, new Vector3(0, -0.2f, 0), new Vector3(10, 0.3f, 8), new Color(0.24f, 0.55f, 0.28f));
            Make("Back wall", PrimitiveType.Cube, new Vector3(0, 1.4f, 2), new Vector3(4.4f, 3.2f, 0.25f), new Color(0.78f, 0.78f, 0.72f));
            Make("Left wall", PrimitiveType.Cube, new Vector3(-2.1f, 1.4f, 0), new Vector3(0.25f, 3.2f, 4.2f), new Color(0.75f, 0.68f, 0.55f));
            Make("Right wall", PrimitiveType.Cube, new Vector3(2.1f, 1.4f, 0), new Vector3(0.25f, 3.2f, 4.2f), new Color(0.65f, 0.72f, 0.8f));
            Make("Roof", PrimitiveType.Cube, new Vector3(0, 3, 0), new Vector3(4.4f, 0.22f, 4.2f), new Color(0.8f, 0.8f, 0.75f));
            Make("Outside box", PrimitiveType.Cube, new Vector3(-3.8f, 0.55f, 2.8f), new Vector3(1.1f, 1.3f, 1.1f), new Color(0.65f, 0.33f, 0.2f));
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

            var reflections = new GameObject("Room reflection probe").AddComponent<ReflectionProbe>();
            reflections.transform.position = new Vector3(0, 1.2f, -0.2f);
            reflections.size = new Vector3(20, 12, 20);
            reflections.mode = ReflectionProbeMode.Baked;
            reflections.resolution = 128;
            reflections.clearFlags = ReflectionProbeClearFlags.SolidColor;
            reflections.backgroundColor = new Color(0.15f, 0.25f, 0.4f);
            // Place contrasting surfaces behind the viewing camera so the spheres show the blur clearly.
            MakeReflectionPanel("Blue reflection panel", -1.65f, new Color(0.25f, 1.4f, 2f));
            MakeReflectionPanel("Gold reflection panel", 1.65f, new Color(2f, 1.1f, 0.2f));
            for (int i = 0; i < 3; i++)
            {
                var sphere = Make("Metal sphere " + i, PrimitiveType.Sphere,
                    new Vector3(-2.6f + i * 2.4f, 0.65f, -3.2f), Vector3.one * 1.2f,
                    new Color(0.9f, 0.65f, 0.25f), false);
                var material = sphere.GetComponent<Renderer>().sharedMaterial;
                material.SetFloat("_Metallic", 1f);
                material.SetFloat("_Smoothness", 0.2f + i * 0.4f);
                sphere.GetComponent<Renderer>().reflectionProbeUsage = ReflectionProbeUsage.Simple;
            }
            controller.LodGroups = new LODGroup[3];
            for (int i = 0; i < 3; i++)
            {
                var lodObject = new GameObject("LOD demonstration " + i);
                lodObject.transform.position = new Vector3(3.7f, 0f, -2.1f + i * 2.5f);
                var lod = lodObject.AddComponent<LODGroup>();
                var levels = new LOD[3];
                for (int level = 0; level < 3; level++)
                {
                    var type = level == 0 ? PrimitiveType.Sphere : level == 1 ? PrimitiveType.Cylinder : PrimitiveType.Cube;
                    var scale = level == 1 ? new Vector3(1.1f, 0.55f, 1.1f) : Vector3.one * 1.1f;
                    var shape = Make("LOD " + i + " level " + level, type,
                        lodObject.transform.position + Vector3.up * 0.55f, scale,
                        new Color(0.2f, 0.65f, 0.85f), false);
                    shape.transform.SetParent(lodObject.transform, true);
                    levels[level] = new LOD(new[] { 0.6f, 0.3f, 0.1f }[level], new[] { shape.GetComponent<Renderer>() });
                    levels[level].fadeTransitionWidth = 0.2f;
                }
                lod.SetLODs(levels);
                lod.fadeMode = LODFadeMode.CrossFade;
                lod.animateCrossFading = false;
                lod.RecalculateBounds();
                controller.LodGroups[i] = lod;
            }
            var positions = new List<Vector3>();
            foreach (float y in new[] { 0.35f, 1.3f, 2.5f })
                foreach (float z in new[] { -2.7f, -1.4f, 0.2f, 1.5f })
                    foreach (float x in new[] { -3.5f, -1.6f, 0f, 1.6f, 3.5f })
                        positions.Add(new Vector3(x, y, z));
            var group = new GameObject("Light Probe Group").AddComponent<LightProbeGroup>();
            group.probePositions = positions.ToArray();

            var lighting = new LightingSettings {
                bakedGI = true,
                realtimeGI = false,
                mixedBakeMode = MixedLightingMode.Shadowmask,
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
            if (!Lightmapping.Bake()) throw new InvalidOperationException("Custom SRP 07 light bake failed.");
            if (!Array.Exists(LightmapSettings.lightmaps, map => map.shadowMask != null) ||
                LightmapSettings.lightProbes == null ||
                LightmapSettings.lightProbes.count == 0)
                throw new InvalidOperationException("Custom SRP 07 bake produced no shadow mask or probes.");

            EditorSceneManager.SaveScene(scene);
            AssetDatabase.SaveAssets();
            Debug.Log("Custom SRP 07 baked " + LightmapSettings.lightmaps.Length + " lightmaps and " +
                LightmapSettings.lightProbes.count + " probes.");
        }

        static void BakeReflection(UnityEngine.SceneManagement.Scene scene)
        {
            const string path = Folder + "/RoomReflection.exr";
            var probe = UnityEngine.Object.FindFirstObjectByType<ReflectionProbe>();
            if (probe == null || !Lightmapping.BakeReflectionProbe(probe, path))
                throw new InvalidOperationException("Custom SRP 07 reflection probe bake failed.");
            AssetDatabase.ImportAsset(path);
            var cubemap = AssetDatabase.LoadAssetAtPath<Cubemap>(path);
            if (cubemap == null)
                throw new InvalidOperationException("Custom SRP 07 reflection bake produced no cubemap.");
            // Keep the separately baked EXR reference when the scene is reopened.
            probe.mode = ReflectionProbeMode.Custom;
            probe.customBakedTexture = cubemap;
            EditorSceneManager.MarkSceneDirty(scene);
            EditorSceneManager.SaveScene(scene);
            AssetDatabase.SaveAssets();
        }

        static void MakeReflectionPanel(string name, float x, Color emission)
        {
            var panel = Make(name, PrimitiveType.Cube, new Vector3(x, 1.9f, -10.5f),
                new Vector3(3.2f, 3.8f, 0.12f), Color.black, false);
            panel.layer = ReflectionPanelLayer;
            GameObjectUtility.SetStaticEditorFlags(panel, StaticEditorFlags.ReflectionProbeStatic);
            var renderer = panel.GetComponent<Renderer>();
            renderer.shadowCastingMode = ShadowCastingMode.Off;
            renderer.reflectionProbeUsage = ReflectionProbeUsage.Off;
            renderer.sharedMaterial.SetColor("_EmissionColor", emission);
            EditorUtility.SetDirty(renderer.sharedMaterial);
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
                material = new Material(Shader.Find("Custom SRP/07 Lit"));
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
                GameObjectUtility.SetStaticEditorFlags(item, StaticEditorFlags.ContributeGI | StaticEditorFlags.ReflectionProbeStatic);
                renderer.receiveGI = ReceiveGI.Lightmaps;
                renderer.scaleInLightmap = 2f;
            }
            return item;
        }
    }
}
