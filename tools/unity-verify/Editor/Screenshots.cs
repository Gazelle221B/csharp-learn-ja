using System;
using System.Collections;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEngine;
using UnityEngine.Rendering.Universal;
using Random = UnityEngine.Random;

namespace UnityVerify
{
    internal sealed class Screenshot
    {
        internal readonly string Path;
        internal readonly string WindowType;
        internal readonly int Width;
        internal readonly int Height;
        internal readonly int CropHeight;
        internal readonly Action Prepare;
        internal readonly bool Play;
        internal readonly Action<EditorWindow> ConfigureWindow;
        internal readonly Action RestoreWindow;
        internal readonly int PlayFrames;
        internal readonly Action<int> BeforePlayFrame;
        internal readonly Action<string> AfterCapture;

        internal Screenshot(string pathWithoutPng, string windowType, int width, int height, Action prepare,
            bool play = false, Action<EditorWindow> configureWindow = null, Action restoreWindow = null,
            int cropHeight = 0, int playFrames = 8, Action<int> beforePlayFrame = null,
            Action<string> afterCapture = null)
        {
            Path = pathWithoutPng + ".png";
            WindowType = windowType;
            Width = width;
            Height = height;
            CropHeight = cropHeight == 0 ? height : cropHeight;
            Prepare = prepare;
            Play = play;
            ConfigureWindow = configureWindow;
            RestoreWindow = restoreWindow;
            PlayFrames = playFrames;
            BeforePlayFrame = beforePlayFrame;
            AfterCapture = afterCapture;
        }
    }

    public static class Screenshots
    {
        private static IEnumerator capture;
        private static double resumeAt;
        private static double deadline;

        public static void Run()
        {
            if (Application.isBatchMode) throw new InvalidOperationException("Screenshot capture requires the Unity GUI.");
            var output = Environment.GetEnvironmentVariable("UNITY_LESSON_SHOTS_DIR");
            if (string.IsNullOrEmpty(output)) throw new InvalidOperationException("Missing UNITY_LESSON_SHOTS_DIR.");
            capture = CaptureAll(output);
            deadline = EditorApplication.timeSinceStartup + 15 * 60;
            EditorApplication.update += Advance;
        }

        private static void Advance()
        {
            try
            {
                var now = EditorApplication.timeSinceStartup;
                if (now > deadline) throw new TimeoutException("Screenshot capture did not finish.");
                if (now < resumeAt) return;
                if (capture.MoveNext())
                {
                    resumeAt = now + (capture.Current is double delay ? delay : 0);
                    return;
                }
                Finish(0);
            }
            catch (Exception exception)
            {
                Debug.LogException(exception);
                Finish(1);
            }
        }

        private static void Finish(int code)
        {
            ScreenshotCustomSRP.RestoreActive();
            EditorApplication.update -= Advance;
            (capture as IDisposable)?.Dispose();
            EditorApplication.Exit(code);
        }

        private static IEnumerator CaptureAll(string output)
        {
            Setup.Configure();
            if (!ScreenshotPerformanceLesson.HasTextResources)
            {
                ScreenshotPerformanceLesson.ImportTextResources();
                var importDeadline = EditorApplication.timeSinceStartup + 60;
                while (!ScreenshotPerformanceLesson.HasTextResources)
                {
                    if (EditorApplication.timeSinceStartup > importDeadline)
                        throw new TimeoutException("TMP Essentials did not finish importing.");
                    yield return 0.25;
                }
            }
            EditorSettings.enterPlayModeOptionsEnabled = true;
            EditorSettings.enterPlayModeOptions = EnterPlayModeOptions.DisableDomainReload;
            var shots = ScreenshotEarlyLessons.Plan().Concat(ScreenshotPerformanceLesson.Plan())
                .Concat(ScreenshotLaterLessons.Plan()).Concat(ScreenshotMovementLessons.Plan())
                .Concat(ScreenshotObjectManagementLessons.Plan())
                .Concat(ScreenshotObjectManagementMoreLessons.Plan())
                .Concat(ScreenshotObjectManagementFinalLessons.Plan())
                .Concat(ScreenshotProceduralMeshes.Plan())
                .Concat(ScreenshotProceduralMeshes.PlanSpheres())
                .Concat(ScreenshotProceduralMeshes.PlanGeodesicSpheres())
                .Concat(ScreenshotPseudorandomNoise.Plan())
                .Concat(ScreenshotPseudorandomSurfaces.Plan())
                .Concat(ScreenshotSphericalSurfaceFlow.Plan())
                .Concat(ScreenshotPaddleSquare.Plan())
                .Concat(ScreenshotMinecomb.Plan())
                .Concat(ScreenshotRunner2.Plan())
                .Concat(ScreenshotMaze2.Plan())
                .Concat(ScreenshotSerpensquares.Plan())
                .Concat(ScreenshotMatch3.Plan())
                .Concat(ScreenshotBouncyBallShooter.Plan())
                .Concat(ScreenshotTowerDefense.Plan())
                .Concat(ScreenshotTowerDefenseMore.Plan())
                .Concat(ScreenshotFlowTextureDistortion.Plan())
                .Concat(ScreenshotFlowDirectionalFlow.Plan())
                .Concat(ScreenshotFlowWaves.Plan())
                .Concat(ScreenshotFlowLookingThroughWater.Plan())
                .Concat(ScreenshotCustomSRP.Plan())
                .Concat(ScreenshotHexMap.Plan())
                .Concat(ScreenshotMeshBasics.Plan())
                .Concat(ScreenshotMarchingSquares.Plan())
                .Concat(ScreenshotRendering.Plan())
                .Concat(ScreenshotRendering.AdvancedPlan())
                .Concat(ScreenshotRendering.AdvancedPostPlan())
                .Concat(ScreenshotRendering.AdvancedAaPlan())
                .Concat(ScreenshotGamePatterns.Plan());
            var selectedSeries = Environment.GetEnvironmentVariable("UNITY_LESSON_SHOTS_SERIES");
            if (!string.IsNullOrEmpty(selectedSeries))
                shots = shots.Where(shot => shot.Path.StartsWith(selectedSeries + "/", StringComparison.Ordinal));
            if (int.TryParse(Environment.GetEnvironmentVariable("UNITY_LESSON_SHOTS_FROM"), out var fromLesson))
                shots = shots.Where(shot => int.TryParse(shot.Path.Split('/')[1].Split('-')[0], out var lesson)
                    && lesson >= fromLesson);
            var written = new List<string>();
            foreach (var shot in shots)
            {
                Debug.Log($"Capturing {shot.Path}");
                var prototypes = shot.Path.StartsWith("prototypes/", StringComparison.Ordinal);
                if (QualitySettings.renderPipeline is UniversalRenderPipelineAsset pipeline)
                    pipeline.supportsHDR = prototypes;
                Selection.activeObject = null;
                var scene = EditorSceneManager.NewScene(NewSceneSetup.EmptyScene, NewSceneMode.Single);
                shot.Prepare();
                var parts = shot.Path.Split('/');
                var sceneName = parts.Length == 3 ? parts[0] + "-" + parts[1] : parts[0];
                // A lesson can open its own saved scene in place of this scratch scene.
                if (scene.IsValid() && scene.isLoaded)
                    EditorSceneManager.SaveScene(scene, $"{ScreenshotScene.Generated}/{sceneName}.unity");

                if (shot.Play)
                {
                    Random.InitState(2026);
                    Time.captureFramerate = 60;
                    EditorApplication.playModeStateChanged += PauseOnPlay;
                    EditorApplication.EnterPlaymode();
                    while (!EditorApplication.isPlaying || !EditorApplication.isPaused) yield return null;
                    EditorApplication.playModeStateChanged -= PauseOnPlay;
                }

                var type = TypeCache.GetTypesDerivedFrom<EditorWindow>().Single(type => type.Name == shot.WindowType);
                var window = (EditorWindow)ScriptableObject.CreateInstance(type);
                try
                {
                    window.ShowUtility();
                    window.position = new Rect(100, 120, shot.Width, shot.Height);
                    window.Focus();
                    window.Repaint();
                    yield return 0.4;
                    shot.ConfigureWindow?.Invoke(window);
                    window.Focus();
                    window.Repaint();

                    if (shot.Play)
                    {
                        // Render a fixed number of frames even when importing shaders takes longer.
                        for (var frame = 0; frame < shot.PlayFrames; frame++)
                        {
                            shot.BeforePlayFrame?.Invoke(frame);
                            EditorApplication.Step();
                            yield return 0.09;
                        }
                    }

                    window.Repaint();
                    yield return 0.5;
                    var relativePath = shot.Path.StartsWith("movement/") || shot.Path.StartsWith("object-management/")
                        || shot.Path.StartsWith("procedural-meshes/") || shot.Path.StartsWith("pseudorandom-noise/")
                        || shot.Path.StartsWith("pseudorandom-surfaces/")
                        || shot.Path.StartsWith("tower-defense/") || shot.Path.StartsWith("flow/")
                        || shot.Path.StartsWith("custom-srp/")
                        || shot.Path.StartsWith("hex-map/")
                        || shot.Path.StartsWith("mesh-basics/")
                        || shot.Path.StartsWith("marching-squares/")
                        || shot.Path.StartsWith("rendering/")
                        || shot.Path.StartsWith("advanced-rendering/")
                        || shot.Path.StartsWith("game-patterns/")
                        || prototypes
                        ? shot.Path : "basics/" + shot.Path;
                    var file = Path.Combine(output, relativePath);
                    Directory.CreateDirectory(Path.GetDirectoryName(file));
                    var captured = false;
                    for (var attempt = 0; attempt < 5 && !captured; attempt++)
                    {
                        if (attempt > 0) window.Focus();
                        window.Repaint();
                        yield return 0.25;
                        captured = ScreenshotPixels.TrySave(window, shot.Width, shot.CropHeight, file);
                        if (captured || attempt != 1) continue;

                        // Reopen an unresponsive floating window without advancing the game.
                        window.Close();
                        window = (EditorWindow)ScriptableObject.CreateInstance(type);
                        window.ShowUtility();
                        window.position = new Rect(100, 120, shot.Width, shot.Height);
                        window.Focus();
                        window.Repaint();
                        yield return 0.4;
                        shot.ConfigureWindow?.Invoke(window);
                    }
                    if (!captured) throw new InvalidOperationException($"The Unity window capture is blank: {shot.Path}");
                    shot.AfterCapture?.Invoke(file);
                    written.Add(relativePath);
                }
                finally
                {
                    shot.RestoreWindow?.Invoke();
                    if (window) window.Close();
                }

                if (shot.Play)
                {
                    EditorApplication.ExitPlaymode();
                    while (EditorApplication.isPlayingOrWillChangePlaymode) yield return null;
                    Time.captureFramerate = 0;
                    yield return 0.2;
                }
            }

            File.WriteAllText(Path.Combine(output, "shots.json"),
                "[\n  \"" + string.Join("\",\n  \"", written) + "\"\n]\n");
        }

        private static void PauseOnPlay(PlayModeStateChange state)
        {
            if (state == PlayModeStateChange.EnteredPlayMode) EditorApplication.isPaused = true;
        }
    }
}
