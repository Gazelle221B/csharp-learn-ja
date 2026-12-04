using System.Collections.Generic;
using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEngine.SceneManagement;

namespace UnityVerify
{
    public static class ObjectManagementTestScenes
    {
        public const string First = "Assets/UnityVerify/Generated/ObjectManagementTestLevel1.unity";
        public const string Second = "Assets/UnityVerify/Generated/ObjectManagementTestLevel2.unity";

        public static void Configure()
        {
            var previousActive = SceneManager.GetActiveScene();
            if (string.IsNullOrEmpty(previousActive.path))
            {
                EditorSceneManager.SaveScene(previousActive,
                    "Assets/UnityVerify/Generated/ObjectManagementTestBootstrap.unity");
            }
            var scenes = new List<EditorBuildSettingsScene>(EditorBuildSettings.scenes);
            foreach (var path in new[] { First, Second })
            {
                var scene = EditorSceneManager.NewScene(NewSceneSetup.EmptyScene, NewSceneMode.Additive);
                EditorSceneManager.SaveScene(scene, path);
                EditorSceneManager.CloseScene(scene, true);
                scenes.RemoveAll(entry => entry.path == path);
                scenes.Add(new EditorBuildSettingsScene(path, true));
            }
            if (previousActive.IsValid() && previousActive.isLoaded)
                SceneManager.SetActiveScene(previousActive);
            EditorBuildSettings.scenes = scenes.ToArray();
        }
    }
}
