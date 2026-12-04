using System;
using System.Collections.Generic;
using System.Reflection;
using UnityEditor;
using UnityEditor.Events;
using UnityEditorInternal;
using UnityEngine;
using UnityEngine.Events;
using UnityEngine.UI;
using L02 = CSharpLearn.ObjectManagement.Lesson02;
using L04 = CSharpLearn.ObjectManagement.Lesson04;
using L05 = CSharpLearn.ObjectManagement.Lesson05;
using L06 = CSharpLearn.ObjectManagement.Lesson06;
using L07 = CSharpLearn.ObjectManagement.Lesson07;
using L08 = CSharpLearn.ObjectManagement.Lesson08;
using Object = UnityEngine.Object;
using Random = UnityEngine.Random;

namespace UnityVerify
{
    internal static class ScreenshotObjectManagementMoreLessons
    {
        private const string Prefix = "object-management/";

        internal static IEnumerable<Screenshot> Plan()
        {
            // Lesson 05: Spawn Zones
            yield return new Screenshot(Prefix + "05-spawn-zones/sphere-zone", "GameView", 850, 560,
                PrepareSphereZone, play: true, beforePlayFrame: SphereZoneFrame);
            yield return new Screenshot(Prefix + "05-spawn-zones/cube-zone", "GameView", 850, 560,
                PrepareCubeZone, play: true, beforePlayFrame: CubeZoneFrame);
            yield return new Screenshot(Prefix + "05-spawn-zones/composite-zone", "GameView", 850, 560,
                PrepareCompositeZone, play: true, beforePlayFrame: CompositeZoneFrame);

            // Lesson 06: More Game State
            yield return new Screenshot(Prefix + "06-more-game-state/reproducible", "GameView", 850, 560,
                PrepareRotatingTrail, play: true, beforePlayFrame: RotatingTrailFrame);
            yield return new Screenshot(Prefix + "06-more-game-state/level-inspector", "InspectorWindow", 570, 520,
                PrepareLevelInspector);
            yield return new Screenshot(Prefix + "06-more-game-state/speed-sliders", "GameView", 850, 560,
                PrepareSpeedSliders, play: true, beforePlayFrame: SpeedSlidersFrame);

            // Lesson 07: Configuring Shapes
            yield return new Screenshot(Prefix + "07-configuring-shapes/movement-zones", "GameView", 850, 560,
                PrepareMovementZones, play: true, beforePlayFrame: MovementZonesFrame);
            yield return new Screenshot(Prefix + "07-configuring-shapes/spawn-config", "InspectorWindow", 570, 560,
                PrepareSpawnConfigInspector);
            yield return new Screenshot(Prefix + "07-configuring-shapes/override-config", "GameView", 850, 560,
                PrepareOverrideConfig, play: true, beforePlayFrame: OverrideConfigFrame);

            // Lesson 08: More Factories
            yield return new Screenshot(Prefix + "08-more-factories/composite-shapes", "GameView", 850, 560,
                PrepareCompositeShapesShowcase, play: true, beforePlayFrame: CompositeShapesFrame);
            yield return new Screenshot(Prefix + "08-more-factories/two-factories", "InspectorWindow", 570, 500,
                PrepareTwoFactoriesInspector);
            yield return new Screenshot(Prefix + "08-more-factories/mixed-zones", "GameView", 850, 560,
                PrepareMixedZones, play: true, beforePlayFrame: MixedZonesFrame);
        }

        // --- Shared helpers ---

        private static Material CreateMaterial(string name, Color color, bool instanced = false)
        {
            var shader = instanced ? "CSharpLearn/URP Instanced Shape" : "Universal Render Pipeline/Lit";
            var material = ScreenshotScene.Material(shader, "OM2 " + name);
            material.SetColor(instanced ? "_ShapeColor" : "_BaseColor", color);
            material.enableInstancing = instanced;
            EditorUtility.SetDirty(material);
            return material;
        }

        private static void SetupLighting(Vector3 cameraPos, Vector3 lookAt, float fov = 42f)
        {
            RenderSettings.ambientLight = new Color(0.45f, 0.45f, 0.45f);
            ScreenshotScene.Light(new Vector3(42f, -35f, 0f));
            var camera = ScreenshotScene.Camera(cameraPos, lookAt, 5f);
            camera.orthographic = false;
            camera.fieldOfView = fov;
            camera.backgroundColor = new Color32(23, 30, 41, 255);
            camera.clearFlags = CameraClearFlags.SolidColor;
        }

        private static void CreateGround(float y = -3.8f)
        {
            var ground = GameObject.CreatePrimitive(PrimitiveType.Cube);
            ground.name = "Ground";
            ground.transform.position = new Vector3(0f, y, 0f);
            ground.transform.localScale = new Vector3(30f, 0.5f, 20f);
            ground.GetComponent<MeshRenderer>().sharedMaterial = CreateMaterial("Ground", new Color32(118, 138, 150, 255));
        }

        private static L04.ShapeFactory SimpleFactory04()
        {
            var path = ScreenshotScene.Generated + "/OM2SimpleFactory04.asset";
            var factory = AssetDatabase.LoadAssetAtPath<L04.ShapeFactory>(path);
            if (!factory)
            {
                factory = ScriptableObject.CreateInstance<L04.ShapeFactory>();
                AssetDatabase.CreateAsset(factory, path);
            }
            var types = new[] { PrimitiveType.Cube, PrimitiveType.Sphere, PrimitiveType.Capsule };
            var prefabs = new L02.Shape[types.Length];
            for (int i = 0; i < types.Length; i++)
            {
                var item = GameObject.CreatePrimitive(types[i]);
                item.name = "OM2_" + types[i];
                item.AddComponent<L02.Shape>();
                item.GetComponent<MeshRenderer>().sharedMaterial = CreateMaterial("White", Color.white, true);
                var prefab = PrefabUtility.SaveAsPrefabAsset(item, ScreenshotScene.Generated + "/OM2Shape" + types[i] + ".prefab");
                prefabs[i] = prefab.GetComponent<L02.Shape>();
                Object.DestroyImmediate(item);
            }
            Set(factory, "prefabs", prefabs);
            Set(factory, "materials", TwoMaterials());
            Set(factory, "recycle", true);
            EditorUtility.SetDirty(factory);
            AssetDatabase.SaveAssets();
            return factory;
        }

        private static L07.ShapeFactory ShapeFactory07()
        {
            var path = ScreenshotScene.Generated + "/OM2Factory07.asset";
            var factory = AssetDatabase.LoadAssetAtPath<L07.ShapeFactory>(path);
            if (!factory)
            {
                factory = ScriptableObject.CreateInstance<L07.ShapeFactory>();
                AssetDatabase.CreateAsset(factory, path);
            }
            var types = new[] { PrimitiveType.Cube, PrimitiveType.Sphere, PrimitiveType.Capsule };
            var prefabs = new L07.Shape[types.Length];
            for (int i = 0; i < types.Length; i++)
            {
                var item = GameObject.CreatePrimitive(types[i]);
                item.name = "OM2_07_" + types[i];
                item.AddComponent<L07.Shape>();
                item.GetComponent<MeshRenderer>().sharedMaterial = CreateMaterial("White", Color.white, true);
                var prefab = PrefabUtility.SaveAsPrefabAsset(item, ScreenshotScene.Generated + "/OM2Shape07" + types[i] + ".prefab");
                prefabs[i] = prefab.GetComponent<L07.Shape>();
                Object.DestroyImmediate(item);
            }
            Set(factory, "prefabs", prefabs);
            Set(factory, "materials", TwoMaterials());
            Set(factory, "recycle", true);
            EditorUtility.SetDirty(factory);
            AssetDatabase.SaveAssets();
            return factory;
        }

        private static L08.ShapeFactory SimpleFactory08()
        {
            var path = ScreenshotScene.Generated + "/Simple Shape Factory.asset";
            var factory = AssetDatabase.LoadAssetAtPath<L08.ShapeFactory>(path);
            if (!factory)
            {
                factory = ScriptableObject.CreateInstance<L08.ShapeFactory>();
                AssetDatabase.CreateAsset(factory, path);
            }
            factory.name = "Simple Shape Factory";
            var types = new[] { PrimitiveType.Cube, PrimitiveType.Sphere, PrimitiveType.Capsule };
            var prefabs = new L08.Shape[types.Length];
            for (int i = 0; i < types.Length; i++)
            {
                var item = GameObject.CreatePrimitive(types[i]);
                item.name = types[i].ToString();
                var shape = item.AddComponent<L08.Shape>();
                Set(shape, "meshRenderers", new[] { item.GetComponent<MeshRenderer>() });
                item.GetComponent<MeshRenderer>().sharedMaterial = CreateMaterial("White", Color.white, true);
                var prefab = PrefabUtility.SaveAsPrefabAsset(item, ScreenshotScene.Generated + "/OM2Simple08_" + types[i] + ".prefab");
                prefabs[i] = prefab.GetComponent<L08.Shape>();
                Object.DestroyImmediate(item);
            }
            Set(factory, "prefabs", prefabs);
            Set(factory, "materials", TwoMaterials());
            Set(factory, "recycle", true);
            EditorUtility.SetDirty(factory);
            AssetDatabase.SaveAssets();
            return factory;
        }

        private static L08.ShapeFactory CompositeFactory08()
        {
            var path = ScreenshotScene.Generated + "/Composite Shape Factory.asset";
            var factory = AssetDatabase.LoadAssetAtPath<L08.ShapeFactory>(path);
            if (!factory)
            {
                factory = ScriptableObject.CreateInstance<L08.ShapeFactory>();
                AssetDatabase.CreateAsset(factory, path);
            }
            factory.name = "Composite Shape Factory";
            var white = CreateMaterial("White", Color.white, true);
            var prefabs = new[]
            {
                SaveCubeWithSpherePrefab(white),
                SaveCompositeCapsulePrefab(white),
                SaveCompositeCubePrefab(white)
            };
            Set(factory, "prefabs", prefabs);
            Set(factory, "materials", TwoMaterials());
            Set(factory, "recycle", true);
            EditorUtility.SetDirty(factory);
            AssetDatabase.SaveAssets();
            return factory;
        }

        private static L08.Shape SaveCubeWithSpherePrefab(Material material)
        {
            var cube = GameObject.CreatePrimitive(PrimitiveType.Cube);
            cube.name = "Cube With Sphere";
            var sphere = GameObject.CreatePrimitive(PrimitiveType.Sphere);
            sphere.transform.SetParent(cube.transform, false);
            sphere.transform.localScale = Vector3.one * 1.35f;
            var renderers = new[] { cube.GetComponent<MeshRenderer>(), sphere.GetComponent<MeshRenderer>() };
            foreach (var r in renderers) r.sharedMaterial = material;
            var shape = cube.AddComponent<L08.Shape>();
            Set(shape, "meshRenderers", renderers);
            var prefab = PrefabUtility.SaveAsPrefabAsset(cube, ScreenshotScene.Generated + "/CubeWithSphere.prefab");
            Object.DestroyImmediate(cube);
            return prefab.GetComponent<L08.Shape>();
        }

        private static L08.Shape SaveCompositeCapsulePrefab(Material material)
        {
            var root = GameObject.CreatePrimitive(PrimitiveType.Capsule);
            root.name = "Composite Capsule";
            var c1 = GameObject.CreatePrimitive(PrimitiveType.Capsule);
            c1.transform.SetParent(root.transform, false);
            c1.transform.localRotation = Quaternion.Euler(90f, 0f, 0f);
            var c2 = GameObject.CreatePrimitive(PrimitiveType.Capsule);
            c2.transform.SetParent(root.transform, false);
            c2.transform.localRotation = Quaternion.Euler(0f, 0f, 90f);
            var renderers = new[]
            {
                root.GetComponent<MeshRenderer>(), c1.GetComponent<MeshRenderer>(), c2.GetComponent<MeshRenderer>()
            };
            foreach (var r in renderers) r.sharedMaterial = material;
            var shape = root.AddComponent<L08.Shape>();
            Set(shape, "meshRenderers", renderers);
            var prefab = PrefabUtility.SaveAsPrefabAsset(root, ScreenshotScene.Generated + "/CompositeCapsule.prefab");
            Object.DestroyImmediate(root);
            return prefab.GetComponent<L08.Shape>();
        }

        private static L08.Shape SaveCompositeCubePrefab(Material material)
        {
            var root = GameObject.CreatePrimitive(PrimitiveType.Cube);
            root.name = "Composite Cube";
            var c1 = GameObject.CreatePrimitive(PrimitiveType.Cube);
            c1.transform.SetParent(root.transform, false);
            c1.transform.localRotation = Quaternion.Euler(45f, 45f, 0f);
            var c2 = GameObject.CreatePrimitive(PrimitiveType.Cube);
            c2.transform.SetParent(root.transform, false);
            c2.transform.localRotation = Quaternion.Euler(0f, 45f, 45f);
            var renderers = new[]
            {
                root.GetComponent<MeshRenderer>(), c1.GetComponent<MeshRenderer>(), c2.GetComponent<MeshRenderer>()
            };
            foreach (var r in renderers) r.sharedMaterial = material;
            var shape = root.AddComponent<L08.Shape>();
            Set(shape, "meshRenderers", renderers);
            var prefab = PrefabUtility.SaveAsPrefabAsset(root, ScreenshotScene.Generated + "/CompositeCube.prefab");
            Object.DestroyImmediate(root);
            return prefab.GetComponent<L08.Shape>();
        }

        private static Material[] TwoMaterials()
        {
            var matte = CreateMaterial("Matte", Color.white, true);
            matte.SetFloat("_Metallic", 0f);
            matte.SetFloat("_Smoothness", 0.1f);
            var glossy = CreateMaterial("Glossy", Color.white, true);
            glossy.SetFloat("_Metallic", 0.7f);
            glossy.SetFloat("_Smoothness", 0.9f);
            return new[] { matte, glossy };
        }

        // --- Lesson 05 Shots ---

        private static void PrepareSphereZone()
        {
            SetupLighting(new Vector3(0f, 3.5f, -12.5f), Vector3.zero);
            var zoneObj = new GameObject("Sphere Spawn Zone");
            zoneObj.transform.localScale = new Vector3(4.5f, 3.2f, 4.5f);
            zoneObj.transform.localRotation = Quaternion.Euler(0f, 0f, 18f);
            var zone = zoneObj.AddComponent<L05.SphereSpawnZone>();
            Set(zone, "surfaceOnly", true);
        }

        private static void SphereZoneFrame(int frame)
        {
            if (frame != 0) return;
            var zone = Object.FindAnyObjectByType<L05.SphereSpawnZone>();
            SpawnCluster(zone, SimpleFactory04(), 160, 0.25f, 0.52f);
        }

        private static void PrepareCubeZone()
        {
            SetupLighting(new Vector3(7.5f, 5.5f, -9.5f), Vector3.zero);
            var zoneObj = new GameObject("Cube Spawn Zone");
            zoneObj.transform.localScale = new Vector3(5.5f, 4.2f, 5.5f);
            var zone = zoneObj.AddComponent<L05.CubeSpawnZone>();
            Set(zone, "surfaceOnly", true);
        }

        private static void CubeZoneFrame(int frame)
        {
            if (frame != 0) return;
            var zone = Object.FindAnyObjectByType<L05.CubeSpawnZone>();
            SpawnCluster(zone, SimpleFactory04(), 180, 0.22f, 0.45f);
        }

        private static void PrepareCompositeZone()
        {
            SetupLighting(new Vector3(0f, 6f, -16f), Vector3.zero, 44f);
            var root = new GameObject("Composite Spawn Zone");
            var composite = root.AddComponent<L05.CompositeSpawnZone>();

            var s1 = MakeZone<L05.SphereSpawnZone>(root.transform, "Sphere Solid", new Vector3(-5.2f, 1.5f, 0f), Vector3.one * 2.1f, false);
            var s2 = MakeZone<L05.SphereSpawnZone>(root.transform, "Sphere Surface", new Vector3(-1.8f, -1.7f, 0f), Vector3.one * 2.1f, true);
            var c1 = MakeZone<L05.CubeSpawnZone>(root.transform, "Cube Solid", new Vector3(1.8f, 1.5f, 0f), Vector3.one * 3.2f, false);
            var c2 = MakeZone<L05.CubeSpawnZone>(root.transform, "Cube Surface", new Vector3(5.2f, -1.7f, 0f), Vector3.one * 3.2f, true);
            Set(composite, "spawnZones", new L05.SpawnZone[] { s1, s2, c1, c2 });
        }

        private static void CompositeZoneFrame(int frame)
        {
            if (frame != 0) return;
            var zone = Object.FindAnyObjectByType<L05.CompositeSpawnZone>();
            SpawnCluster(zone, SimpleFactory04(), 260, 0.2f, 0.42f);
        }

        private static T MakeZone<T>(Transform parent, string name, Vector3 pos, Vector3 scale, bool surfaceOnly)
            where T : Component
        {
            var obj = new GameObject(name);
            obj.transform.SetParent(parent, false);
            obj.transform.localPosition = pos;
            obj.transform.localScale = scale;
            var zone = obj.AddComponent<T>();
            Set(zone, "surfaceOnly", surfaceOnly);
            return zone;
        }

        private static void SpawnCluster(L05.SpawnZone zone, L04.ShapeFactory factory, int count, float minScale, float maxScale)
        {
            Random.InitState(2026);
            for (int i = 0; i < count; i++)
            {
                var shape = factory.GetRandom();
                shape.transform.localPosition = zone.SpawnPoint;
                shape.transform.localRotation = Random.rotation;
                shape.transform.localScale = Vector3.one * Random.Range(minScale, maxScale);
                shape.SetColor(Random.ColorHSV(0f, 1f, 0.6f, 1f, 0.5f, 1f, 1f, 1f));
            }
        }

        // --- Lesson 06 Shots ---

        private static void PrepareRotatingTrail()
        {
            SetupLighting(new Vector3(0f, 6.5f, -17f), Vector3.zero, 44f);
            var yRotObj = new GameObject("Y Rotator");
            var yRot = yRotObj.AddComponent<L06.RotatingObject>();
            Set(yRot, "angularVelocity", new Vector3(0f, 90f, 0f));
            yRot.enabled = false;

            var xRotObj = new GameObject("X Rotator");
            xRotObj.transform.SetParent(yRotObj.transform, false);
            var xRot = xRotObj.AddComponent<L06.RotatingObject>();
            Set(xRot, "angularVelocity", new Vector3(15f, 0f, 0f));
            xRot.enabled = false;

            var compObj = new GameObject("Composite Spawn Zone");
            compObj.transform.SetParent(xRotObj.transform, false);
            var comp = compObj.AddComponent<L06.CompositeSpawnZone>();

            var front = MakeZone<L06.SphereSpawnZone>(compObj.transform, "Front Sphere", new Vector3(0f, 0f, 5.5f), Vector3.one * 0.65f, false);
            var back = MakeZone<L06.SphereSpawnZone>(compObj.transform, "Back Sphere", new Vector3(0f, 0f, -5.5f), Vector3.one * 0.65f, false);
            Set(comp, "spawnZones", new L06.SpawnZone[] { front, back });
            Set(comp, "sequential", true);
        }

        private static void RotatingTrailFrame(int frame)
        {
            if (frame != 0) return;
            Random.InitState(601);
            var factory = SimpleFactory04();
            var comp = Object.FindAnyObjectByType<L06.CompositeSpawnZone>();
            var rotators = Object.FindObjectsByType<L06.RotatingObject>();
            for (int step = 0; step < 110; step++)
            {
                foreach (var r in rotators) r.Step(0.04f);
                var shape = factory.GetRandom();
                shape.transform.localPosition = comp.SpawnPoint;
                shape.transform.localRotation = Random.rotation;
                shape.transform.localScale = Vector3.one * Random.Range(0.28f, 0.55f);
                shape.SetColor(Color.HSVToRGB((step % 2) * 0.52f + 0.06f, 0.78f, 0.96f));
            }
        }

        private static void PrepareLevelInspector()
        {
            var yRot = new GameObject("Y Rotator").AddComponent<L06.RotatingObject>();
            Set(yRot, "angularVelocity", new Vector3(0f, 90f, 0f));
            var xRot = new GameObject("X Rotator").AddComponent<L06.RotatingObject>();
            xRot.transform.SetParent(yRot.transform, false);
            Set(xRot, "angularVelocity", new Vector3(15f, 0f, 0f));
            var comp = new GameObject("Composite Spawn Zone").AddComponent<L06.CompositeSpawnZone>();
            comp.transform.SetParent(xRot.transform, false);
            Set(comp, "sequential", true);

            var level = new GameObject("Game Level").AddComponent<L06.GameLevel>();
            Set(level, "spawnZone", comp);
            Set(level, "persistentObjects", new L06.PersistableObject[] { yRot, xRot, comp });
            SelectOnly(level);
        }

        private static void PrepareSpeedSliders()
        {
            PrepareRotatingTrail();
            var canvasObj = new GameObject("Canvas", typeof(RectTransform), typeof(Canvas), typeof(CanvasScaler), typeof(GraphicRaycaster));
            canvasObj.GetComponent<Canvas>().renderMode = RenderMode.ScreenSpaceOverlay;
            var panel = new GameObject("Speed Controls", typeof(RectTransform), typeof(Image));
            panel.transform.SetParent(canvasObj.transform, false);
            Rect(panel.GetComponent<RectTransform>(), new Vector2(20f, -20f), new Vector2(430f, 108f));
            panel.GetComponent<Image>().color = new Color(0.08f, 0.12f, 0.18f, 0.94f);
            BuildSlider(panel.transform, "Creation Speed", 6.5f, 17f);
            BuildSlider(panel.transform, "Destruction Speed", 2.0f, 62f);
        }

        private static void SpeedSlidersFrame(int frame) => RotatingTrailFrame(frame);

        private static void BuildSlider(Transform parent, string label, float value, float y)
        {
            var labelObj = new GameObject(label + " Label", typeof(RectTransform), typeof(Text));
            labelObj.transform.SetParent(parent, false);
            Rect(labelObj.GetComponent<RectTransform>(), new Vector2(14f, -y), new Vector2(195f, 28f));
            var text = labelObj.GetComponent<Text>();
            text.font = Resources.GetBuiltinResource<Font>("LegacyRuntime.ttf");
            text.fontSize = 16;
            text.color = Color.white;
            text.text = $"{label}  {value:0.0}";

            var sliderObj = new GameObject(label, typeof(RectTransform), typeof(Image), typeof(Slider));
            sliderObj.transform.SetParent(parent, false);
            Rect(sliderObj.GetComponent<RectTransform>(), new Vector2(215f, -y), new Vector2(195f, 22f));
            sliderObj.GetComponent<Image>().color = new Color32(59, 75, 93, 255);
            var fill = new GameObject("Fill", typeof(RectTransform), typeof(Image));
            fill.transform.SetParent(sliderObj.transform, false);
            fill.GetComponent<Image>().color = new Color32(69, 172, 202, 255);
            var fillRect = fill.GetComponent<RectTransform>();
            fillRect.anchorMin = Vector2.zero;
            fillRect.anchorMax = Vector2.one;
            fillRect.offsetMin = fillRect.offsetMax = Vector2.zero;
            var handle = new GameObject("Handle", typeof(RectTransform), typeof(Image));
            handle.transform.SetParent(sliderObj.transform, false);
            var handleRect = handle.GetComponent<RectTransform>();
            handleRect.anchorMin = new Vector2(0f, 0f);
            handleRect.anchorMax = new Vector2(0f, 1f);
            handleRect.sizeDelta = new Vector2(12f, 4f);
            var slider = sliderObj.GetComponent<Slider>();
            slider.fillRect = fillRect;
            slider.handleRect = handleRect;
            slider.targetGraphic = handle.GetComponent<Image>();
            slider.maxValue = 10f;
            slider.value = value;
        }

        private static void Rect(RectTransform rect, Vector2 position, Vector2 size)
        {
            rect.anchorMin = rect.anchorMax = new Vector2(0f, 1f);
            rect.pivot = new Vector2(0f, 1f);
            rect.anchoredPosition = position;
            rect.sizeDelta = size;
        }

        // --- Lesson 07 Shots ---

        private static void PrepareMovementZones()
        {
            SetupLighting(new Vector3(0f, 5.5f, -17f), new Vector3(0f, 0.8f, 0f), 45f);
            CreateGround(-3.6f);

            var left = MakeZone<L07.SphereSpawnZone>(null, "Upward Blue Zone", new Vector3(-5.2f, -2.0f, 0f), Vector3.one * 1.3f, false);
            Set(left, "spawnConfig", Config07(L07.SpawnZone.SpawnConfiguration.MovementDirection.Upward, 2.2f, 3.0f, 0.52f, 0.62f));

            var center = MakeZone<L07.SphereSpawnZone>(null, "Outward Warm Zone", new Vector3(0f, 0.5f, 0f), Vector3.one * 1.1f, true);
            Set(center, "spawnConfig", Config07(L07.SpawnZone.SpawnConfiguration.MovementDirection.Outward, 1.4f, 2.1f, 0.02f, 0.14f));

            var right = MakeZone<L07.CubeSpawnZone>(null, "Forward Green Zone", new Vector3(5.2f, -1.0f, 0f), Vector3.one * 2.0f, false);
            right.transform.rotation = Quaternion.Euler(-35f, -20f, 0f);
            Set(right, "spawnConfig", Config07(L07.SpawnZone.SpawnConfiguration.MovementDirection.Forward, 2.0f, 2.8f, 0.28f, 0.38f));
        }

        private static void MovementZonesFrame(int frame)
        {
            if (frame != 0) return;
            Random.InitState(701);
            var factory = ShapeFactory07();
            var zones = Object.FindObjectsByType<L07.SpawnZone>();
            var shapes = new List<L07.Shape>();
            for (int step = 0; step < 32; step++)
            {
                foreach (var s in shapes) s.GameUpdate(0.08f);
                foreach (var z in zones)
                {
                    var shape = factory.GetRandom();
                    z.ConfigureSpawn(shape);
                    shapes.Add(shape);
                }
            }
        }

        private static void PrepareSpawnConfigInspector()
        {
            var zoneObj = new GameObject("Sphere Spawn Zone");
            var zone = zoneObj.AddComponent<L07.SphereSpawnZone>();
            Set(zone, "surfaceOnly", true);
            Set(zone, "spawnConfig", new L07.SpawnZone.SpawnConfiguration
            {
                movementDirection = L07.SpawnZone.SpawnConfiguration.MovementDirection.Outward,
                speed = new L07.FloatRange { min = 1.5f, max = 2.5f },
                angularSpeed = new L07.FloatRange { min = 20f, max = 90f },
                scale = new L07.FloatRange { min = 0.25f, max = 0.85f },
                color = new L07.ColorRangeHSV
                {
                    hue = new L07.FloatRange { min = 0.05f, max = 0.20f },
                    saturation = new L07.FloatRange { min = 0.65f, max = 1f },
                    value = new L07.FloatRange { min = 0.45f, max = 1f }
                }
            });
            SelectOnly(zone);
        }

        private static void PrepareOverrideConfig()
        {
            SetupLighting(new Vector3(0f, 5.5f, -16f), new Vector3(0f, 1.0f, 0f), 45f);
            CreateGround(-3.4f);

            var root = new GameObject("Composite Override Zone");
            var composite = root.AddComponent<L07.CompositeSpawnZone>();
            var z1 = MakeZone<L07.SphereSpawnZone>(root.transform, "Zone A", new Vector3(-4.5f, -1.8f, 0f), Vector3.one * 1.4f, false);
            var z2 = MakeZone<L07.CubeSpawnZone>(root.transform, "Zone B", new Vector3(0f, -1.8f, 0f), Vector3.one * 2.2f, true);
            var z3 = MakeZone<L07.SphereSpawnZone>(root.transform, "Zone C", new Vector3(4.5f, -1.8f, 0f), Vector3.one * 1.4f, true);
            Set(composite, "spawnZones", new L07.SpawnZone[] { z1, z2, z3 });
            Set(composite, "sequential", true);
            Set(composite, "overrideConfig", true);
            Set(composite, "spawnConfig", Config07(L07.SpawnZone.SpawnConfiguration.MovementDirection.Upward, 1.8f, 2.5f, 0.04f, 0.14f));
        }

        private static void OverrideConfigFrame(int frame)
        {
            if (frame != 0) return;
            Random.InitState(703);
            var factory = ShapeFactory07();
            var composite = Object.FindAnyObjectByType<L07.CompositeSpawnZone>();
            var shapes = new List<L07.Shape>();
            for (int step = 0; step < 36; step++)
            {
                foreach (var s in shapes) s.GameUpdate(0.08f);
                for (int k = 0; k < 3; k++)
                {
                    var shape = factory.GetRandom();
                    composite.ConfigureSpawn(shape);
                    shapes.Add(shape);
                }
            }
        }

        private static L07.SpawnZone.SpawnConfiguration Config07(
            L07.SpawnZone.SpawnConfiguration.MovementDirection dir,
            float speedMin, float speedMax, float hueMin, float hueMax)
        {
            return new L07.SpawnZone.SpawnConfiguration
            {
                movementDirection = dir,
                speed = new L07.FloatRange { min = speedMin, max = speedMax },
                angularSpeed = new L07.FloatRange { min = 20f, max = 90f },
                scale = new L07.FloatRange { min = 0.35f, max = 0.65f },
                color = new L07.ColorRangeHSV
                {
                    hue = new L07.FloatRange { min = hueMin, max = hueMax },
                    saturation = new L07.FloatRange { min = 0.7f, max = 1f },
                    value = new L07.FloatRange { min = 0.6f, max = 1f }
                }
            };
        }

        // --- Lesson 08 Shots ---

        private static void PrepareCompositeShapesShowcase()
        {
            SetupLighting(new Vector3(0f, 3.2f, -8.5f), new Vector3(0f, 0.3f, 0f), 38f);
            CreateGround(-1.6f);
        }

        private static void CompositeShapesFrame(int frame)
        {
            if (frame != 0) return;
            var factory = CompositeFactory08();
            var positions = new[] { new Vector3(-3.0f, 0.4f, 0f), new Vector3(0f, 0.4f, 0f), new Vector3(3.0f, 0.4f, 0f) };
            var palettes = new[]
            {
                new[] { new Color32(236, 102, 74, 255), new Color32(72, 186, 224, 255) },
                new[] { new Color32(242, 186, 62, 255), new Color32(90, 202, 140, 255), new Color32(142, 114, 232, 255) },
                new[] { new Color32(234, 92, 138, 255), new Color32(76, 178, 234, 255), new Color32(246, 212, 82, 255) }
            };
            for (int i = 0; i < 3; i++)
            {
                var shape = factory.Get(i, i % 2);
                shape.transform.localPosition = positions[i];
                shape.transform.localRotation = Quaternion.Euler(22f, -32f + i * 18f, 10f);
                shape.transform.localScale = Vector3.one * 1.15f;
                for (int c = 0; c < shape.ColorCount; c++) shape.SetColor(palettes[i][c], c);
            }
        }

        private static void PrepareTwoFactoriesInspector()
        {
            var host = new GameObject("Game");
            var storage = host.AddComponent<L06.PersistentStorage>();
            var game = host.AddComponent<L08.Game>();
            Set(game, "shapeFactories", new[] { SimpleFactory08(), CompositeFactory08() });
            Set(game, "storage", storage);
            SelectOnly(game);
        }

        private static void PrepareMixedZones()
        {
            SetupLighting(new Vector3(0f, 5.2f, -15.5f), new Vector3(0f, 0.2f, 0f), 44f);
            CreateGround(-3.4f);

            var simpleFactory = SimpleFactory08();
            var compositeFactory = CompositeFactory08();

            var left = MakeZone<L08.SphereSpawnZone>(null, "Simple Zone", new Vector3(-4.2f, 0.2f, 0f), Vector3.one * 2.6f, false);
            Set(left, "spawnConfig", new L08.SpawnZone.SpawnConfiguration
            {
                factories = new[] { simpleFactory },
                scale = new L07.FloatRange { min = 0.55f, max = 0.85f },
                color = new L07.ColorRangeHSV
                {
                    hue = new L07.FloatRange { min = 0.50f, max = 0.65f },
                    saturation = new L07.FloatRange { min = 0.65f, max = 1f },
                    value = new L07.FloatRange { min = 0.65f, max = 1f }
                },
                uniformColor = true
            });

            var right = MakeZone<L08.SphereSpawnZone>(null, "Composite Zone", new Vector3(4.2f, 0.2f, 0f), Vector3.one * 2.6f, false);
            Set(right, "spawnConfig", new L08.SpawnZone.SpawnConfiguration
            {
                factories = new[] { compositeFactory },
                scale = new L07.FloatRange { min = 0.55f, max = 0.85f },
                color = new L07.ColorRangeHSV
                {
                    hue = new L07.FloatRange { min = 0f, max = 1f },
                    saturation = new L07.FloatRange { min = 0.7f, max = 1f },
                    value = new L07.FloatRange { min = 0.65f, max = 1f }
                },
                uniformColor = false
            });
        }

        private static void MixedZonesFrame(int frame)
        {
            if (frame != 0) return;
            Random.InitState(808);
            var zones = Object.FindObjectsByType<L08.SpawnZone>();
            foreach (var zone in zones)
            {
                for (int i = 0; i < 36; i++) zone.SpawnShape();
            }
        }

        private static void SelectOnly(Component component)
        {
            foreach (var other in component.GetComponents<Component>())
                InternalEditorUtility.SetIsInspectorExpanded(other, other == component);
            Selection.activeGameObject = component.gameObject;
        }

        private static void Set(Object target, string name, object value)
        {
            for (var type = target.GetType(); type != null; type = type.BaseType)
            {
                var field = type.GetField(name, BindingFlags.Instance | BindingFlags.Public | BindingFlags.NonPublic | BindingFlags.DeclaredOnly);
                if (field == null) continue;
                field.SetValue(target, value);
                return;
            }
            throw new MissingFieldException(target.GetType().FullName, name);
        }
    }

    // Keep key fields expanded in Inspector screenshots for Lessons 06–08.
    [CustomEditor(typeof(L06.GameLevel))]
    internal sealed class ScreenshotGameLevel06Editor : Editor
    {
        public override void OnInspectorGUI()
        {
            serializedObject.Update();
            using (new EditorGUI.DisabledScope(true))
                EditorGUILayout.PropertyField(serializedObject.FindProperty("m_Script"));
            EditorGUILayout.PropertyField(serializedObject.FindProperty("spawnZone"));
            var persistent = serializedObject.FindProperty("persistentObjects");
            persistent.isExpanded = true;
            EditorGUILayout.PropertyField(persistent, true);
            serializedObject.ApplyModifiedProperties();
        }
    }

    [CustomEditor(typeof(L07.SphereSpawnZone))]
    internal sealed class ScreenshotSphereZone07Editor : Editor
    {
        public override void OnInspectorGUI()
        {
            serializedObject.Update();
            using (new EditorGUI.DisabledScope(true))
                EditorGUILayout.PropertyField(serializedObject.FindProperty("m_Script"));
            EditorGUILayout.PropertyField(serializedObject.FindProperty("surfaceOnly"));
            var config = serializedObject.FindProperty("spawnConfig");
            config.isExpanded = true;
            var color = config.FindPropertyRelative("color");
            if (color != null) color.isExpanded = true;
            EditorGUILayout.PropertyField(config, true);
            serializedObject.ApplyModifiedProperties();
        }
    }

    [CustomEditor(typeof(L08.Game))]
    internal sealed class ScreenshotGame08Editor : Editor
    {
        public override void OnInspectorGUI()
        {
            serializedObject.Update();
            using (new EditorGUI.DisabledScope(true))
                EditorGUILayout.PropertyField(serializedObject.FindProperty("m_Script"));
            var factories = serializedObject.FindProperty("shapeFactories");
            factories.isExpanded = true;
            EditorGUILayout.PropertyField(factories, true);
            EditorGUILayout.PropertyField(serializedObject.FindProperty("storage"));
            var levels = serializedObject.FindProperty("levelScenes");
            levels.isExpanded = true;
            EditorGUILayout.PropertyField(levels, true);
            EditorGUILayout.PropertyField(serializedObject.FindProperty("reseedOnLoad"));
            serializedObject.ApplyModifiedProperties();
        }
    }
}
