using System.Collections.Generic;
using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEngine;
using RD16 = CSharpLearn.Rendering.StaticLighting.Editor;
using RD17 = CSharpLearn.Rendering.MixedLighting.Editor;
using RD18 = CSharpLearn.Rendering.RealtimeGI.Editor;

namespace UnityVerify
{
    // Rendering 第16〜18回のテスト用に、光を焼いたシーンを作ります。
    // 焼いた結果は色空間（Gamma / Linear）で変わるので、毎回焼き直します。焼き込みは小さな場面・低い解像度で行います。
    public static class RenderingBakedScenes
    {
        public const string Folder = "Assets/UnityVerify/Generated/RenderingBaked";
        public const string StaticLightingFolder = Folder + "/Rendering16";
        public const string StaticLighting = StaticLightingFolder + "/" + RD16.StaticLightingSceneBuilder.SceneName;
        public const string MixedLightingFolder = Folder + "/Rendering17";

        public const string RealtimeGIFolder = Folder + "/Rendering18";
        public const string RealtimeGI = RealtimeGIFolder + "/" + RD18.RealtimeGISceneBuilder.SceneName;

        public static string MixedLighting(MixedLightingMode mode) => MixedLightingFolder + "/" + RD17.MixedLightingSceneBuilder.SceneName(mode);

        public static void Configure()
        {
            var scenes = new List<EditorBuildSettingsScene>(EditorBuildSettings.scenes);
            Add(scenes, RD16.StaticLightingSceneBuilder.BuildAndBake(StaticLightingFolder));
            foreach (MixedLightingMode mode in RD17.MixedLightingSceneBuilder.Modes)
            {
                Add(scenes, RD17.MixedLightingSceneBuilder.BuildAndBake(MixedLightingFolder, mode));
            }
            Add(scenes, RD18.RealtimeGISceneBuilder.BuildAndPrecompute(RealtimeGIFolder));
            EditorBuildSettings.scenes = scenes.ToArray();
            // 焼いたシーンを開いたままにせず、何もない新しいシーンに戻します。
            EditorSceneManager.NewScene(NewSceneSetup.EmptyScene, NewSceneMode.Single);
        }

        private static void Add(List<EditorBuildSettingsScene> scenes, string path)
        {
            scenes.RemoveAll(entry => entry.path == path);
            scenes.Add(new EditorBuildSettingsScene(path, true));
        }
    }
}
