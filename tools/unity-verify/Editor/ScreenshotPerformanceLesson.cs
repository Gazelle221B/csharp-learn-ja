using System.Collections.Generic;
using System.IO;
using CatlikeBasics.MeasuringPerformance;
using TMPro;
using UnityEditor;
using UnityEditorInternal;
using UnityEngine;
using UnityEngine.UI;

namespace UnityVerify
{
    internal static class ScreenshotPerformanceLesson
    {
        internal static IEnumerable<Screenshot> Plan()
        {
            const string chapter = "04-measuring-performance/";
            yield return new Screenshot(chapter + "frame-debugger", "FrameDebuggerWindow", 620, 60,
                PrepareGraph);
            yield return new Screenshot(chapter + "frame-rate-display", "InspectorWindow", 560, 430,
                PrepareDisplay, cropHeight: 234);
            yield return new Screenshot(chapter + "graph-transitions", "InspectorWindow", 560, 390,
                PrepareGraph, cropHeight: 325);
        }

        private static void PrepareGraph()
        {
            ScreenshotScene.Camera(new Vector3(3f, 2f, -4f), Vector3.zero, 2.1f);
            ScreenshotScene.Light(new Vector3(50f, -30f, 0f));

            var prefab = ScreenshotScene.PointPrefab(ScreenshotScene.Material("Graph/Point URP 3D", "Point URP 3D"));
            var graph = new GameObject("Graph").AddComponent<Graph>();
            ScreenshotScene.Set(graph, "pointPrefab", prefab);
            ScreenshotScene.Set(graph, "resolution", 10);
            ScreenshotScene.Set(graph, "function", FunctionLibrary.FunctionName.Wave);
            ScreenshotScene.Set(graph, "transitionMode", Graph.TransitionMode.Cycle);
            ScreenshotScene.Set(graph, "functionDuration", 1f);
            ScreenshotScene.Set(graph, "transitionDuration", 1f);
            Selection.activeGameObject = graph.gameObject;
        }

        internal static bool HasTextResources =>
            AssetDatabase.LoadAssetAtPath<TMP_Settings>("Assets/TextMesh Pro/Resources/TMP Settings.asset") != null;

        internal static void ImportTextResources()
        {
            // Use the same font resources imported by the editor's TMP Essentials button.
            var package = UnityEditor.PackageManager.PackageInfo.FindForAssembly(typeof(TextMeshProUGUI).Assembly);
            var resources = Path.Combine(package.resolvedPath, "Package Resources", "TMP Essential Resources.unitypackage");
            if (!File.Exists(resources)) throw new FileNotFoundException("TMP Essentials package was not found.", resources);
            UnityEditor.AssetPackage.Package.Import(resources, false);
        }

        private static void PrepareDisplay()
        {
            var canvasObject = new GameObject("Canvas", typeof(RectTransform), typeof(Canvas),
                typeof(CanvasScaler), typeof(GraphicRaycaster));
            canvasObject.GetComponent<Canvas>().renderMode = RenderMode.ScreenSpaceOverlay;
            var panel = new GameObject("Panel", typeof(RectTransform), typeof(CanvasRenderer), typeof(Image));
            var panelRect = panel.GetComponent<RectTransform>();
            panelRect.SetParent(canvasObject.transform, false);
            panelRect.anchorMin = panelRect.anchorMax = panelRect.pivot = Vector2.one;
            panelRect.anchoredPosition = new Vector2(-12f, -12f);
            panelRect.sizeDelta = new Vector2(120f, 150f);
            panel.GetComponent<Image>().color = new Color(0f, 0f, 0f, 0.5f);

            var displayObject = new GameObject("Frame Rate Display", typeof(RectTransform), typeof(CanvasRenderer));
            var displayRect = displayObject.GetComponent<RectTransform>();
            displayRect.SetParent(panelRect, false);
            displayRect.anchorMin = Vector2.zero;
            displayRect.anchorMax = Vector2.one;
            displayRect.offsetMin = new Vector2(8f, 8f);
            displayRect.offsetMax = new Vector2(-8f, -8f);
            var display = displayObject.AddComponent<TextMeshProUGUI>();
            display.font = TMP_Settings.defaultFontAsset;
            display.text = "FPS";
            display.fontSize = 24f;
            display.color = Color.white;
            display.alignment = TextAlignmentOptions.TopRight;
            var counter = displayObject.AddComponent<FrameRateCounter>();
            ScreenshotScene.Set(counter, "display", display);
            ScreenshotScene.Set(counter, "displayMode", FrameRateCounter.DisplayMode.FPS);
            ScreenshotScene.Set(counter, "sampleDuration", 1f);
            // Keep the assignment visible without scrolling through the text formatting controls.
            foreach (var component in displayObject.GetComponents<Component>())
                InternalEditorUtility.SetIsInspectorExpanded(component, component == counter);
            Selection.activeGameObject = displayObject;
        }
    }
}
