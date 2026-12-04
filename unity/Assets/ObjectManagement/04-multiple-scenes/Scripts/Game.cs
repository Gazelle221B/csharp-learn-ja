using System.Collections;
using System.IO;
using CSharpLearn.ObjectManagement.Lesson02;
using UnityEngine;
using UnityEngine.SceneManagement;

namespace CSharpLearn.ObjectManagement.Lesson04
{
    public sealed class Game : Lesson03.Game
    {
        [SerializeField] private string[] levelScenes = { "Level 1", "Level 2" };

        [SerializeField, HideInInspector] private int currentLevel;
        [SerializeField, HideInInspector] private int loadedLevelBuildIndex = -1;

        public int CurrentLevel => currentLevel;
        public bool IsLoading { get; private set; }
        public Scene LevelScene => loadedLevelBuildIndex < 0
            ? default : SceneManager.GetSceneByBuildIndex(loadedLevelBuildIndex);

        private void Start()
        {
            if (IsLoading || LevelScene.isLoaded) return;

            for (int level = 1; level <= levelScenes.Length; level++)
            {
                int index = FindBuildIndex(level);
                if (index < 0) continue;
                Scene scene = SceneManager.GetSceneByBuildIndex(index);
                if (!scene.isLoaded) continue;

                ActivateLevel(level, scene);
                return;
            }
            SwitchLevel(1);
        }

        protected override void Update()
        {
            if (IsLoading || !LevelScene.isLoaded) return;

            if (!HandlePoolInput())
            {
                int requested = ObjectInput.RequestedLevel;
                if (requested > 0 && SwitchLevel(requested)) return;
            }
            if (!IsLoading) Advance(Time.deltaTime);
        }

        public override Shape CreateShape()
        {
            if (IsLoading || !LevelScene.isLoaded) return null;

            // Play 中に別のシーンを選んでいても、形は今のレベルに置きます。
            SceneManager.SetActiveScene(LevelScene);
            return base.CreateShape();
        }

        public bool SwitchLevel(int level)
        {
            int index = FindBuildIndex(level);
            if (IsLoading || index < 0 || index == gameObject.scene.buildIndex) return false;

            BeginNewGame();
            StartCoroutine(LoadLevel(level, index, null));
            return true;
        }

        public override void SaveGame()
        {
            if (IsLoading || !LevelScene.isLoaded) return;

            storage.Save(2, writer =>
            {
                writer.Write(shapes.Count);
                writer.Write(LevelScene.buildIndex);
                WriteShapes(writer);
            });
        }

        public override bool LoadGame()
        {
            if (IsLoading) return false;

            int level = 1;
            int index = -1;
            ShapeData[] saved = null;
            bool loaded = storage.TryLoad(2, (reader, version, count) =>
            {
                index = version < 2 ? FindBuildIndex(1) : reader.ReadInt();
                level = FindLevel(index);
                if (level == 0 || index == gameObject.scene.buildIndex)
                {
                    throw new InvalidDataException("保存されたレベルが見つかりません。");
                }
                saved = ReadShapes(reader, version, count);
            });
            if (!loaded) return false;

            BeginNewGame();
            StartCoroutine(LoadLevel(level, index, saved));
            return true;
        }

        private IEnumerator LoadLevel(int level, int index, ShapeData[] saved)
        {
            IsLoading = true;
            try
            {
                if (LevelScene.isLoaded) yield return SceneManager.UnloadSceneAsync(LevelScene);

                Scene scene = SceneManager.GetSceneByBuildIndex(index);
                if (!scene.isLoaded)
                {
                    yield return SceneManager.LoadSceneAsync(index, LoadSceneMode.Additive);
                    scene = SceneManager.GetSceneByBuildIndex(index);
                }

                ActivateLevel(level, scene);
                if (saved != null) RestoreShapes(saved);
            }
            finally
            {
                IsLoading = false;
            }
        }

        private void ActivateLevel(int level, Scene scene)
        {
            SceneManager.SetActiveScene(scene);
            loadedLevelBuildIndex = scene.buildIndex;
            currentLevel = level;
        }

        private int FindBuildIndex(int level)
        {
            if (level < 1 || level > levelScenes.Length) return -1;

            string entry = levelScenes[level - 1];
            if (string.IsNullOrEmpty(entry)) return -1;
            for (int i = 0; i < SceneManager.sceneCountInBuildSettings; i++)
            {
                string path = SceneUtility.GetScenePathByBuildIndex(i);
                if (entry == path || entry == Path.GetFileNameWithoutExtension(path)) return i;
            }
            return -1;
        }

        private int FindLevel(int index)
        {
            if (index < 0) return 0;
            for (int level = 1; level <= levelScenes.Length; level++)
            {
                if (FindBuildIndex(level) == index) return level;
            }
            return 0;
        }
    }
}
