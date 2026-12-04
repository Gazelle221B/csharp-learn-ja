using System;
using System.Collections.Generic;
using System.Reflection;
using UnityEditor;
using UnityEngine;
using CatlikeBasics.ClockDemo;
using BuildingGraph = CatlikeBasics.BuildingAGraph.Graph;
using SurfaceGraph = CatlikeBasics.MathematicalSurfaces.Graph;
using SurfaceFunction = CatlikeBasics.MathematicalSurfaces.FunctionLibrary.FunctionName;
using Object = UnityEngine.Object;

namespace UnityVerify
{
    internal static class ScreenshotEarlyLessons
    {
        private static Action restoreShadows;
        internal static IEnumerable<Screenshot> Plan()
        {
            const string clock = "01-game-objects-and-scripts/";
            yield return new Screenshot(clock + "clock-transform", "InspectorWindow", 480, 250,
                () => Selection.activeGameObject = new GameObject("Clock"), cropHeight: 195);
            yield return new Screenshot(clock + "clock-hierarchy", "SceneHierarchyWindow", 340, 397,
                () => Selection.activeGameObject = BuildClock(), configureWindow: ExpandClock);
            yield return new Screenshot(clock + "clock-arms", "InspectorWindow", 510, 306, SelectClockScript);
            yield return new Screenshot(clock + "clock-scene", "SceneView", 700, 470, () => BuildClock(true),
                configureWindow: FrameClock);

            const string graph = "02-building-a-graph/";
            yield return new Screenshot(graph + "point-prefab", "ProjectBrowser", 720, 215,
                () => Selection.activeObject = ScreenshotScene.PointPrefab().gameObject,
                configureWindow: ShowPrefabs);
            yield return new Screenshot(graph + "graph-settings", "InspectorWindow", 480, 286, () => BuildGraph(false));
            yield return new Screenshot(graph + "point-material", "InspectorWindow", 500, 390,
                () => Selection.activeObject = PointMaterial(false), cropHeight: 138);
            yield return new Screenshot(graph + "graph-game-view", "GameView", 800, 450,
                () => BuildGraph(true), play: true);

            const string surfaces = "03-mathematical-surfaces/";
            yield return new Screenshot(surfaces + "function-picker", "InspectorWindow", 480, 305,
                () => BuildSurfaceGraph(SurfaceFunction.Wave));
            yield return new Screenshot(surfaces + "point-material-3d", "InspectorWindow", 500, 390,
                () => Selection.activeObject = PointMaterial(true), cropHeight: 138);
            yield return new Screenshot(surfaces + "urp-shadows", "InspectorWindow", 535, 530,
                () => Selection.activeObject = UnityEngine.Rendering.GraphicsSettings.defaultRenderPipeline,
                configureWindow: OpenShadows, restoreWindow: RestoreShadows, cropHeight: 380);
            yield return new Screenshot(surfaces + "sphere-game-view", "GameView", 800, 540,
                () => BuildSurfaceGraph(SurfaceFunction.Sphere), play: true);
        }

        private static GameObject BuildClock(bool posed = false)
        {
            var clock = new GameObject("Clock");
            var face = GameObject.CreatePrimitive(PrimitiveType.Cylinder);
            face.name = "Face";
            face.transform.SetParent(clock.transform, false);
            face.transform.localScale = new Vector3(10f, 0.2f, 10f);
            face.transform.localRotation = Quaternion.Euler(90f, 0f, 0f);
            Object.DestroyImmediate(face.GetComponent<CapsuleCollider>());

            var indicatorMaterial = ClockMaterial("Hour Indicator", new Color32(73, 73, 73, 255));
            var armMaterial = ClockMaterial("Clock Arm", Color.black);
            var secondMaterial = ClockMaterial("Seconds Arm", new Color32(179, 0, 0, 255));
            for (var hour = 1; hour <= 12; hour++)
            {
                var angle = 30f * hour * Mathf.Deg2Rad;
                var x = Mathf.Round(4000f * Mathf.Sin(angle)) / 1000f;
                var y = Mathf.Round(4000f * Mathf.Cos(angle)) / 1000f;
                var mark = Cube($"Hour Indicator {hour}", clock.transform, new Vector3(x, y, -0.25f),
                    new Vector3(0.5f, 1f, 0.1f), indicatorMaterial);
                mark.localRotation = Quaternion.Euler(0f, 0f, -30f * hour);
            }

            Arm(clock.transform, "Hours Arm", 0.75f, -0.25f, 0.3f, 2.5f, armMaterial, posed ? 55f : 0f);
            Arm(clock.transform, "Minutes Arm", 1f, -0.35f, 0.2f, 4f, armMaterial, posed ? -65f : 0f);
            Arm(clock.transform, "Seconds Arm", 1.25f, -0.45f, 0.1f, 5f, secondMaterial, posed ? 175f : 0f);
            ScreenshotScene.Camera(new Vector3(0f, 0f, -20f), Vector3.zero, 6f);
            ScreenshotScene.Light(new Vector3(26f, -28f, 0f));
            return clock;
        }

        private static Material ClockMaterial(string name, Color color)
        {
            var material = ScreenshotScene.Material("Universal Render Pipeline/Lit", name);
            material.SetColor("_BaseColor", color);
            EditorUtility.SetDirty(material);
            return material;
        }

        private static Transform Cube(string name, Transform parent, Vector3 position, Vector3 scale, Material material)
        {
            var cube = GameObject.CreatePrimitive(PrimitiveType.Cube);
            cube.name = name;
            cube.transform.SetParent(parent, false);
            cube.transform.localPosition = position;
            cube.transform.localScale = scale;
            Object.DestroyImmediate(cube.GetComponent<BoxCollider>());
            if (material) cube.GetComponent<MeshRenderer>().sharedMaterial = material;
            return cube.transform;
        }

        private static void Arm(Transform root, string name, float y, float z, float width, float length,
            Material material, float angle)
        {
            var pivot = new GameObject(name + " Pivot").transform;
            pivot.SetParent(root, false);
            Cube(name, pivot, new Vector3(0f, y, z), new Vector3(width, length, 0.1f), material);
            pivot.localRotation = Quaternion.Euler(0f, 0f, angle);
        }

        private static void SelectClockScript()
        {
            var clock = BuildClock();
            var script = clock.AddComponent<Clock>();
            ScreenshotScene.Set(script, "hoursPivot", clock.transform.Find("Hours Arm Pivot"));
            ScreenshotScene.Set(script, "minutesPivot", clock.transform.Find("Minutes Arm Pivot"));
            ScreenshotScene.Set(script, "secondsPivot", clock.transform.Find("Seconds Arm Pivot"));
            Selection.activeGameObject = clock;
        }

        private static void ExpandClock(EditorWindow window)
        {
            var expand = window.GetType().GetMethod("SetExpandedRecursive",
                BindingFlags.Instance | BindingFlags.Public | BindingFlags.NonPublic, null,
                new[] { typeof(EntityId), typeof(bool) }, null)
                ?? throw new System.MissingMethodException(window.GetType().Name, "SetExpandedRecursive");
            expand.Invoke(window, new object[] { Selection.activeGameObject.GetEntityId(), true });
        }

        private static void FrameClock(EditorWindow window)
        {
            var sceneView = (SceneView)window;
            sceneView.drawGizmos = false;
            sceneView.showGrid = false;
            sceneView.LookAt(Vector3.zero, Quaternion.identity, 8f, true, true);
        }

        private static Material PointMaterial(bool surface) => ScreenshotScene.Material(
            surface ? "Graph/Point URP 3D" : "Graph/Point URP", surface ? "Point URP 3D" : "Point URP");

        private static void BuildGraph(bool colored)
        {
            var graph = new GameObject("Graph").AddComponent<BuildingGraph>();
            ScreenshotScene.Set(graph, "pointPrefab", ScreenshotScene.PointPrefab(colored ? PointMaterial(false) : null));
            if (colored) ScreenshotScene.Set(graph, "resolution", 30);
            ScreenshotScene.Camera(new Vector3(0f, 0f, -4f), Vector3.zero, 1.35f);
            ScreenshotScene.Light(new Vector3(35f, -30f, 0f));
            Selection.activeGameObject = graph.gameObject;
        }

        private static void ShowPrefabs(EditorWindow window)
        {
            const BindingFlags flags = BindingFlags.Instance | BindingFlags.NonPublic;
            var type = window.GetType();
            type.GetMethod("SetTwoColumns", flags).Invoke(window, null);
            var folder = AssetDatabase.LoadAssetAtPath<DefaultAsset>("Assets/Prefabs");
            type.GetMethod("ShowFolderContents", flags).Invoke(window, new object[] { folder.GetEntityId(), true });
            Selection.activeObject = AssetDatabase.LoadAssetAtPath<GameObject>("Assets/Prefabs/Point.prefab");
        }

        private static void BuildSurfaceGraph(SurfaceFunction function)
        {
            var graph = new GameObject("Graph").AddComponent<SurfaceGraph>();
            ScreenshotScene.Set(graph, "pointPrefab", ScreenshotScene.PointPrefab(PointMaterial(true)));
            ScreenshotScene.Set(graph, "function", function);
            if (function == SurfaceFunction.Sphere) ScreenshotScene.Set(graph, "resolution", 50);
            var camera = ScreenshotScene.Camera(new Vector3(0f, 2f, -3f), Vector3.zero, 1.5f);
            camera.transform.rotation = Quaternion.Euler(35f, 0f, 0f);
            ScreenshotScene.Light(new Vector3(35f, -30f, 0f));
            Selection.activeGameObject = graph.gameObject;
        }

        private static void OpenShadows(EditorWindow window)
        {
            var ui = Type.GetType("UnityEditor.Rendering.Universal.UniversalRenderPipelineAssetUI, Unity.RenderPipelines.Universal.Editor", true);
            const BindingFlags flags = BindingFlags.Static | BindingFlags.NonPublic;
            var state = ui.GetField("k_ExpandedState", flags).GetValue(null);
            var item = state.GetType().GetProperty("Item");
            var groups = ui.GetNestedType("Expandable", BindingFlags.NonPublic);
            var previous = new Dictionary<object, bool>();
            restoreShadows = () =>
            {
                foreach (var (group, expanded) in previous) item.SetValue(state, expanded, new[] { group });
            };
            foreach (var group in Enum.GetValues(groups))
            {
                var name = group.ToString();
                if (name == "None" || name == "All") continue;
                previous[group] = (bool)item.GetValue(state, new[] { group });
                item.SetValue(state, name == "Shadows", new[] { group });
            }
        }

        private static void RestoreShadows()
        {
            restoreShadows?.Invoke();
            restoreShadows = null;
        }
    }
}
