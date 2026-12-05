using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEngine;

namespace CSharpLearn.ObjectManagement.Lesson12.Editor
{
    public static class RegisterLevelObjectMenuItem
    {
        private const string MenuPath = "GameObject/Object Management 12/Register Level Object";

        [MenuItem(MenuPath, true)]
        private static bool ValidateRegistration()
        {
            if (Application.isPlaying || Selection.objects.Length == 0) return false;
            foreach (Object selected in Selection.objects)
            {
                if (!(selected is GameObject)) return false;
            }
            return true;
        }

        [MenuItem(MenuPath)]
        private static void RegisterSelection()
        {
            foreach (Object selected in Selection.objects) Register(selected as GameObject);
        }

        private static void Register(GameObject selected)
        {
            if (!selected || PrefabUtility.IsPartOfPrefabAsset(selected)
                || !selected.scene.IsValid())
            {
                Debug.LogWarning("シーン内のレベル部品を選んでください。", selected);
                return;
            }
            if (!selected.TryGetComponent(out GameLevelObject levelObject))
            {
                Debug.LogWarning("GameLevelObject を持つ物を選んでください。", selected);
                return;
            }
            foreach (GameObject root in selected.scene.GetRootGameObjects())
            {
                if (!root.TryGetComponent(out GameLevel level)) continue;
                if (level.HasLevelObject(levelObject))
                {
                    Debug.LogWarning("この部品は登録済みです。", selected);
                    return;
                }
                Undo.RecordObject(level, "Register Level Object");
                level.RegisterLevelObject(levelObject);
                EditorUtility.SetDirty(level);
                EditorSceneManager.MarkSceneDirty(selected.scene);
                Debug.Log(selected.name + " を " + level.name + " に登録しました。", selected);
                return;
            }
            Debug.LogWarning("同じシーンに GameLevel が見つかりません。", selected);
        }
    }
}
