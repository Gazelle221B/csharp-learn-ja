using System.Collections.Generic;
using UnityEditor;
using UnityEngine;
using GPUGraph = CatlikeBasics.ComputeShaders.GPUGraph;
using JobsFractal = CatlikeBasics.Jobs.Fractal;
using OrganicFractal = CatlikeBasics.OrganicVariety.Fractal;

namespace UnityVerify
{
    internal static class ScreenshotLaterLessons
    {
        internal static IEnumerable<Screenshot> Plan()
        {
            yield return new Screenshot("05-compute-shaders/point-gpu-material", "InspectorWindow", 480, 460,
                () => Selection.activeObject = GraphMaterial(), cropHeight: 141);
            yield return new Screenshot("05-compute-shaders/graph-inspector", "InspectorWindow", 480, 590,
                () => Selection.activeGameObject = CreateGPUGraph(), cropHeight: 406);
            yield return new Screenshot("05-compute-shaders/gpu-wave-game", "GameView", 960, 650,
                () => CreateGPUGraph(), true);

            yield return new Screenshot("06-jobs/fractal-material", "InspectorWindow", 480, 460,
                () => Selection.activeObject = JobsMaterial(), cropHeight: 157);
            yield return new Screenshot("06-jobs/fractal-inspector", "InspectorWindow", 480, 490,
                () => Selection.activeGameObject = CreateJobsFractal(), cropHeight: 307);
            yield return new Screenshot("06-jobs/fractal-game", "GameView", 760, 520,
                () => CreateJobsFractal(), true);

            yield return new Screenshot("07-organic-variety/fractal-material", "InspectorWindow", 480, 460,
                () => Selection.activeObject = OrganicMaterial(), cropHeight: 157);
            yield return new Screenshot("07-organic-variety/organic-inspector", "InspectorWindow", 500, 790,
                () => Selection.activeGameObject = CreateOrganicFractal(), cropHeight: 505);
            yield return new Screenshot("07-organic-variety/organic-game", "GameView", 760, 520,
                () => CreateOrganicFractal(), true);
        }

        static Material GraphMaterial() => ScreenshotScene.Material(
            "Basics/ComputeShaders/Point GPU", "Point GPU");

        static Material JobsMaterial() => ScreenshotScene.Material(
            "Basics/Jobs/Fractal", "Fractal Jobs");

        static Material OrganicMaterial() => ScreenshotScene.Material(
            "Basics/OrganicVariety/Fractal", "Fractal Organic");

        static GameObject CreateGPUGraph()
        {
            ScreenshotScene.Camera(new Vector3(0f, 2.8f, -4f), Vector3.zero, 1.6f);
            ScreenshotScene.Light(new Vector3(30f, -25f, 0f));
            var graphObject = new GameObject("Graph");
            var graph = graphObject.AddComponent<GPUGraph>();
            ScreenshotScene.Set(graph, "computeShader", AssetDatabase.LoadAssetAtPath<ComputeShader>(
                "Assets/Basics/05-compute-shaders/Shaders/FunctionLibraryGPU.compute"));
            ScreenshotScene.Set(graph, "material", GraphMaterial());
            ScreenshotScene.Set(graph, "mesh", ScreenshotScene.PrimitiveMesh(PrimitiveType.Cube));
            // The paragraph following the assembly steps uses resolution 200 as its example.
            ScreenshotScene.Set(graph, "resolution", 200);
            return graphObject;
        }

        static GameObject CreateJobsFractal()
        {
            CreateFractalView();
            var fractalObject = new GameObject("Fractal");
            var fractal = fractalObject.AddComponent<JobsFractal>();
            ScreenshotScene.Set(fractal, "mesh", ScreenshotScene.PrimitiveMesh(PrimitiveType.Sphere));
            ScreenshotScene.Set(fractal, "material", JobsMaterial());
            return fractalObject;
        }

        static GameObject CreateOrganicFractal()
        {
            CreateFractalView();
            var fractalObject = new GameObject("Fractal");
            var fractal = fractalObject.AddComponent<OrganicFractal>();
            ScreenshotScene.Set(fractal, "mesh", ScreenshotScene.PrimitiveMesh(PrimitiveType.Sphere));
            ScreenshotScene.Set(fractal, "leafMesh", ScreenshotScene.PrimitiveMesh(PrimitiveType.Cube));
            ScreenshotScene.Set(fractal, "material", OrganicMaterial());
            ScreenshotScene.Set(fractal, "gradientA", Gradient(
                new Color(0.35f, 0.16f, 0.06f), new Color(0.16f, 0.55f, 0.12f)));
            ScreenshotScene.Set(fractal, "gradientB", Gradient(
                new Color(0.4f, 0.4f, 0.4f), new Color(0.55f, 0.8f, 0.12f)));
            ScreenshotScene.Set(fractal, "leafColorA", new Color(0.12f, 0.55f, 0.08f, 0.2f));
            ScreenshotScene.Set(fractal, "leafColorB", new Color(0.45f, 0.8f, 0.1f, 0.2f));
            return fractalObject;
        }

        static void CreateFractalView()
        {
            ScreenshotScene.Camera(new Vector3(0f, 0.35f, -8f), new Vector3(0f, 0.35f, 0f), 1.55f);
            ScreenshotScene.Light(new Vector3(35f, -25f, 0f));
        }

        static Gradient Gradient(Color start, Color end)
        {
            var gradient = new Gradient();
            gradient.SetKeys(
                new[] { new GradientColorKey(start, 0f), new GradientColorKey(end, 1f) },
                new[] { new GradientAlphaKey(0.5f, 0f), new GradientAlphaKey(0.5f, 1f) });
            return gradient;
        }
    }
}
