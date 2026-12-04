using System;
using System.Collections;
using System.Collections.Generic;
using System.IO;
using CSharpLearn.ObjectManagement.Lesson02;
using UnityEngine;
using UnityEngine.SceneManagement;
using UnityEngine.UI;
using Random = UnityEngine.Random;

namespace CSharpLearn.ObjectManagement.Lesson06
{
    [DisallowMultipleComponent]
    public class Game : MonoBehaviour
    {
        private const int SaveVersion = 3;

        [SerializeField] private ShapeFactory shapeFactory;
        [SerializeField] private PersistentStorage storage;
        [SerializeField] private string[] levelScenes = { "Level 1", "Level 2", "Level 3", "Level 4" };
        [SerializeField] private bool reseedOnLoad;
        [SerializeField] private Slider creationSpeedSlider;
        [SerializeField] private Slider destructionSpeedSlider;

        [SerializeField, HideInInspector] private List<Shape> shapes = new List<Shape>();
        [SerializeField, HideInInspector] private int currentLevel;
        [SerializeField, HideInInspector] private int loadedLevelBuildIndex = -1;

        private Random.State mainRandomState;
        private bool hasMainRandomState;
        private float creationSpeed;
        private float destructionSpeed;
        private float creationProgress;
        private float destructionProgress;

        public IReadOnlyList<Shape> Shapes => shapes;
        public int CurrentLevel => currentLevel;
        public bool IsLoading { get; private set; }
        public float CreationProgress => creationProgress;
        public float DestructionProgress => destructionProgress;
        public Scene LevelScene => loadedLevelBuildIndex < 0
            ? default : SceneManager.GetSceneByBuildIndex(loadedLevelBuildIndex);

        public float CreationSpeed
        {
            get => creationSpeed;
            set => creationSpeed = Mathf.Clamp(value, 0f, 10f);
        }

        public float DestructionSpeed
        {
            get => destructionSpeed;
            set => destructionSpeed = Mathf.Clamp(value, 0f, 10f);
        }

        public void SetCreationSpeed(float value) => CreationSpeed = value;
        public void SetDestructionSpeed(float value) => DestructionSpeed = value;

        private void Awake()
        {
            mainRandomState = Random.state;
            hasMainRandomState = true;
        }

        private void Start()
        {
            if (IsLoading || LevelScene.isLoaded) return;

            BeginNewGame();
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

        private void Update()
        {
            if (IsLoading || !LevelScene.isLoaded) return;

            if (Lesson01.ObjectInput.CreatePressed) CreateShape();
            else if (Lesson03.ObjectInput.DestroyPressed) DestroyShape();
            else if (Lesson01.ObjectInput.ResetPressed) RestartLevel();
            else if (Lesson01.ObjectInput.SavePressed) SaveGame();
            else if (Lesson01.ObjectInput.LoadPressed) LoadGame();
            else
            {
                int requested = ObjectInput.RequestedLevel;
                if (requested > 0) SwitchLevel(requested);
            }
        }

        private void FixedUpdate()
        {
            if (IsLoading || !LevelScene.isLoaded) return;
            Step(Time.deltaTime);
        }

        public void Step(float deltaTime)
        {
            creationProgress += CreationSpeed * deltaTime;
            while (creationProgress >= 1f)
            {
                creationProgress -= 1f;
                CreateShape();
            }

            destructionProgress += DestructionSpeed * deltaTime;
            while (destructionProgress >= 1f)
            {
                destructionProgress -= 1f;
                DestroyShape();
            }
        }

        public Shape CreateShape()
        {
            if (IsLoading || !LevelScene.isLoaded) return null;

            SceneManager.SetActiveScene(LevelScene);
            Shape shape = shapeFactory.GetRandom();
            Transform t = shape.transform;
            t.localPosition = GameLevel.Current
                ? GameLevel.Current.SpawnPoint : Random.insideUnitSphere * 5f;
            t.localRotation = Random.rotation;
            t.localScale = Vector3.one * Random.Range(0.1f, 1f);
            shape.SetColor(Random.ColorHSV(
                hueMin: 0f, hueMax: 1f, saturationMin: 0.5f, saturationMax: 1f,
                valueMin: 0.25f, valueMax: 1f, alphaMin: 1f, alphaMax: 1f
            ));
            shapes.Add(shape);
            return shape;
        }

        public void DestroyShape()
        {
            if (shapes.Count == 0) return;

            int index = Random.Range(0, shapes.Count);
            shapes[index].OriginFactory.Reclaim(shapes[index]);
            int last = shapes.Count - 1;
            shapes[index] = shapes[last];
            shapes.RemoveAt(last);
        }

        public void BeginNewGame()
        {
            if (!hasMainRandomState)
            {
                mainRandomState = Random.state;
                hasMainRandomState = true;
            }
            Random.state = mainRandomState;
            int seed = Random.Range(0, int.MaxValue) ^ (int)Time.unscaledTime;
            mainRandomState = Random.state;
            Random.InitState(seed);

            CreationSpeed = 0f;
            DestructionSpeed = 0f;
            creationProgress = 0f;
            destructionProgress = 0f;
            SyncSliders();

            foreach (Shape shape in shapes) shape.OriginFactory.Reclaim(shape);
            shapes.Clear();
        }

        public bool RestartLevel()
        {
            if (IsLoading || CurrentLevel <= 0) return false;
            return SwitchLevel(CurrentLevel);
        }

        public bool SwitchLevel(int level)
        {
            int index = FindBuildIndex(level);
            if (IsLoading || index < 0 || index == gameObject.scene.buildIndex) return false;

            BeginNewGame();
            StartCoroutine(LoadLevelOnly(level, index));
            return true;
        }

        public void SaveGame()
        {
            if (IsLoading || !LevelScene.isLoaded) return;

            storage.Save(SaveVersion, writer =>
            {
                writer.Write(shapes.Count);
                writer.Write(Random.state);
                writer.Write(CreationSpeed);
                writer.Write(creationProgress);
                writer.Write(DestructionSpeed);
                writer.Write(destructionProgress);
                writer.Write(LevelScene.buildIndex);
                if (GameLevel.Current) GameLevel.Current.Save(writer);
                else writer.Write(0);
                foreach (Shape shape in shapes) WriteShape(writer, shape);
            });
        }

        public bool LoadGame()
        {
            if (IsLoading) return false;
            if (!storage.TryOpenReader(SaveVersion, out GameDataReader reader, out int count))
            {
                return false;
            }

            Random.State savedRandom = default;
            float savedCreationSpeed = 0f;
            float savedCreationProgress = 0f;
            float savedDestructionSpeed = 0f;
            float savedDestructionProgress = 0f;
            int index;
            int level;
            try
            {
                if (reader.Version >= 3)
                {
                    savedRandom = reader.ReadRandomState();
                    savedCreationSpeed = reader.ReadFloat();
                    savedCreationProgress = reader.ReadFloat();
                    savedDestructionSpeed = reader.ReadFloat();
                    savedDestructionProgress = reader.ReadFloat();
                }
                index = reader.Version < 2 ? FindBuildIndex(1) : reader.ReadInt();
                level = FindLevel(index);
                if (level == 0 || index == gameObject.scene.buildIndex)
                {
                    throw new InvalidDataException("保存されたレベルが見つかりません。");
                }
            }
            catch (Exception error) when (error is IOException || error is InvalidDataException)
            {
                reader.Dispose();
                return false;
            }

            BeginNewGame();
            if (reader.Version >= 3)
            {
                if (!reseedOnLoad) Random.state = savedRandom;
                CreationSpeed = savedCreationSpeed;
                creationProgress = savedCreationProgress;
                DestructionSpeed = savedDestructionSpeed;
                destructionProgress = savedDestructionProgress;
                SyncSliders();
            }

            StartCoroutine(LoadGameState(level, index, count, reader));
            return true;
        }

        private IEnumerator LoadLevelOnly(int level, int index)
        {
            IsLoading = true;
            try
            {
                yield return LoadLevelScene(level, index);
            }
            finally
            {
                IsLoading = false;
            }
        }

        private IEnumerator LoadGameState(int level, int index, int count, GameDataReader reader)
        {
            IsLoading = true;
            try
            {
                yield return LoadLevelScene(level, index);
                try
                {
                    if (reader.Version >= 3)
                    {
                        if (GameLevel.Current) GameLevel.Current.Load(reader);
                        else if (reader.ReadInt() != 0)
                        {
                            throw new InvalidDataException("レベルの保存対象が見つかりません。");
                        }
                    }
                    for (int i = 0; i < count; i++) shapes.Add(ReadShape(reader));
                }
                catch (Exception error) when (error is IOException || error is InvalidDataException)
                {
                    Debug.LogWarning(error.Message);
                }
            }
            finally
            {
                reader.Dispose();
                IsLoading = false;
            }
        }

        private IEnumerator LoadLevelScene(int level, int index)
        {
            if (LevelScene.isLoaded) yield return SceneManager.UnloadSceneAsync(LevelScene);

            Scene scene = SceneManager.GetSceneByBuildIndex(index);
            if (!scene.isLoaded)
            {
                yield return SceneManager.LoadSceneAsync(index, LoadSceneMode.Additive);
                scene = SceneManager.GetSceneByBuildIndex(index);
            }
            ActivateLevel(level, scene);
        }

        private void ActivateLevel(int level, Scene scene)
        {
            SceneManager.SetActiveScene(scene);
            loadedLevelBuildIndex = scene.buildIndex;
            currentLevel = level;
        }

        private void SyncSliders()
        {
            if (creationSpeedSlider) creationSpeedSlider.value = CreationSpeed;
            if (destructionSpeedSlider) destructionSpeedSlider.value = DestructionSpeed;
        }

        private static void WriteShape(GameDataWriter writer, Shape shape)
        {
            writer.Write(shape.ShapeId);
            writer.Write(shape.MaterialId);
            writer.Write(shape.transform.localPosition);
            writer.Write(shape.transform.localRotation);
            writer.Write(shape.transform.localScale);
            writer.Write(shape.Color);
        }

        private Shape ReadShape(GameDataReader reader)
        {
            int shapeId = reader.Version > 0 ? reader.ReadInt() : 0;
            int materialId = reader.Version > 0 ? reader.ReadInt() : 0;
            if (!shapeFactory.HasVariant(shapeId, materialId))
            {
                throw new InvalidDataException("保存された形または材質が見つかりません。");
            }

            Shape shape = shapeFactory.Get(shapeId, materialId);
            shape.transform.localPosition = reader.ReadVector3();
            shape.transform.localRotation = reader.ReadQuaternion();
            shape.transform.localScale = reader.ReadVector3();
            shape.SetColor(reader.Version > 0 ? reader.ReadColor() : Color.white);
            return shape;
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
