using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEngine;

namespace CSharpLearn.ObjectManagement.Lesson12.Editor
{
    [CustomEditor(typeof(GameLevel))]
    public sealed class GameLevelInspector : UnityEditor.Editor
    {
        public override void OnInspectorGUI()
        {
            DrawDefaultInspector();
            GameLevel level = (GameLevel)target;
            if (!level.HasMissingLevelObjects) return;
            EditorGUILayout.HelpBox("レベルの一覧に、削除された項目があります。", MessageType.Error);
            using (new EditorGUI.DisabledScope(Application.isPlaying))
            {
                if (!GUILayout.Button("見つからない項目を取り除く")) return;
                Undo.RecordObject(level, "Remove Missing Level Objects");
                level.RemoveMissingLevelObjects();
                EditorUtility.SetDirty(level);
                EditorSceneManager.MarkSceneDirty(level.gameObject.scene);
            }
        }
    }
}
