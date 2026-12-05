using System;
using System.Collections;
using System.Collections.Generic;
using System.IO;
using UnityEngine;
using UnityEngine.SceneManagement;
using UnityEngine.UI;
using Random = UnityEngine.Random;

namespace CSharpLearn.ObjectManagement.Lesson12
{
    [DisallowMultipleComponent]
    public class Game : MonoBehaviour
    {
        private const int SaveVersion = 7;
        public static Game Instance { get; private set; }

        [SerializeField] private ShapeFactory[] shapeFactories;
        [SerializeField] private PersistentStorage storage;
        [SerializeField] private string[] levelScenes = { "Level 1", "Level 2", "Level 3", "Level 4" };
        [SerializeField] private bool reseedOnLoad;
        [SerializeField] private Slider creationSpeedSlider;
        [SerializeField] private Slider destructionSpeedSlider;
        [SerializeField, Min(0f)] private float destroyDuration;

        [SerializeField, HideInInspector] private List<Shape> shapes = new List<Shape>();
        [SerializeField, HideInInspector] private int currentLevel;
        [SerializeField, HideInInspector] private int loadedLevelBuildIndex = -1;

        private Random.State mainRandomState;
        private bool hasMainRandomState;
        private float creationSpeed;
        private float destructionSpeed;
        private float creationProgress;
        private float destructionProgress;
        private bool inGameUpdateLoop;
        private int dyingShapeCount;
        private readonly List<ShapeInstance> killList = new List<ShapeInstance>();
        private readonly List<ShapeInstance> markAsDyingList = new List<ShapeInstance>();

        public IReadOnlyList<Shape> Shapes => shapes;
        public int DyingShapeCount => dyingShapeCount;
        public int CurrentLevel => currentLevel;
        public bool IsLoading { get; private set; }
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

        private void OnEnable()
        {
            Instance = this;
            RegisterFactories();
        }
        private void OnDestroy()
        {
            if (Instance == this) Instance = null;
        }
        public void AddShape(Shape shape)
        {
            shape.SaveIndex = shapes.Count;
            shapes.Add(shape);
        }
        public Shape GetShape(int index)
        {
            if (index < 0 || index >= shapes.Count || !shapes[index])
                throw new InvalidDataException("保存された形の番号が不正です。");
            return shapes[index];
        }
        public void ResolveShapeInstances()
        {
            for (int i = 0; i < shapes.Count; i++) shapes[i].ResolveShapeInstances();
            // 保存の番号で衛星の中心を探し終えるまで、一覧の順番は変えません。
            for (int i = 0; i < shapes.Count; i++)
            {
                Shape shape = shapes[i];
                for (int j = 0; j < shape.Behaviors.Count; j++)
                {
                    if (shape.Behaviors[j].BehaviorType != ShapeBehaviorType.Dying) continue;
                    MarkAsDyingImmediately(shape);
                    break;
                }
            }
        }

        public void RegisterFactories()
        {
            if (shapeFactories == null || shapeFactories.Length == 0) return;
            if (shapeFactories[0] && shapeFactories[0].FactoryId == 0) return;

            for (int i = 0; i < shapeFactories.Length; i++)
            {
                if (shapeFactories[i]) shapeFactories[i].FactoryId = i;
            }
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

            if (ObjectInput.CreatePressed) CreateShape();
            else if (ObjectInput.DestroyPressed) DestroyShape();
            else if (ObjectInput.ResetPressed) RestartLevel();
            else if (ObjectInput.SavePressed) SaveGame();
            else if (ObjectInput.LoadPressed) LoadGame();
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
            inGameUpdateLoop = true;
            try
            {
                for (int i = 0; i < shapes.Count; i++) shapes[i].GameUpdate(deltaTime);
                if (GameLevel.Current) GameLevel.Current.GameUpdate(deltaTime);
            }
            finally
            {
                inGameUpdateLoop = false;
            }
            FlushPendingChanges();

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
            int limit = GameLevel.Current ? GameLevel.Current.PopulationLimit : 0;
            if (limit > 0)
            {
                while (shapes.Count - dyingShapeCount > limit) DestroyShape();
            }
        }

        public void CreateShape()
        {
            if (IsLoading || !LevelScene.isLoaded || !GameLevel.Current) return;
            SceneManager.SetActiveScene(LevelScene);
            GameLevel.Current.SpawnShapes();
        }

        public void DestroyShape()
        {
            if (shapes.Count <= dyingShapeCount) return;
            Shape shape = shapes[Random.Range(dyingShapeCount, shapes.Count)];
            if (destroyDuration <= 0f) Kill(shape);
            else shape.AddBehavior<DyingShapeBehavior>().Initialize(shape, destroyDuration);
        }

        public void Kill(Shape shape)
        {
            if (!ContainsShape(shape)) return;
            if (inGameUpdateLoop) killList.Add(new ShapeInstance(shape));
            else KillImmediately(shape);
        }

        public bool IsMarkedAsDying(Shape shape)
        {
            if (!ContainsShape(shape)) return false;
            if (shape.SaveIndex < dyingShapeCount) return true;
            for (int i = 0; i < markAsDyingList.Count; i++)
            {
                if (markAsDyingList[i].IsValid && markAsDyingList[i].Shape == shape) return true;
            }
            return false;
        }

        public void MarkAsDying(Shape shape)
        {
            if (!ContainsShape(shape) || IsMarkedAsDying(shape)) return;
            if (inGameUpdateLoop) markAsDyingList.Add(new ShapeInstance(shape));
            else MarkAsDyingImmediately(shape);
        }

        private bool ContainsShape(Shape shape) => shape && shape.SaveIndex >= 0
            && shape.SaveIndex < shapes.Count && shapes[shape.SaveIndex] == shape;

        private void MarkAsDyingImmediately(Shape shape)
        {
            int index = shape.SaveIndex;
            if (index < dyingShapeCount) return;
            shapes[dyingShapeCount].SaveIndex = index;
            shapes[index] = shapes[dyingShapeCount];
            shape.SaveIndex = dyingShapeCount;
            shapes[dyingShapeCount++] = shape;
        }

        private void KillImmediately(Shape shape)
        {
            if (!ContainsShape(shape)) return;
            int index = shape.SaveIndex;
            shape.Recycle();
            if (index < dyingShapeCount)
            {
                dyingShapeCount--;
                if (index < dyingShapeCount)
                {
                    shapes[dyingShapeCount].SaveIndex = index;
                    shapes[index] = shapes[dyingShapeCount];
                    index = dyingShapeCount;
                }
            }
            int last = shapes.Count - 1;
            if (index < last)
            {
                shapes[last].SaveIndex = index;
                shapes[index] = shapes[last];
            }
            shapes.RemoveAt(last);
        }

        private void FlushPendingChanges()
        {
            for (int i = 0; i < killList.Count; i++)
            {
                if (killList[i].IsValid) KillImmediately(killList[i].Shape);
            }
            killList.Clear();
            for (int i = 0; i < markAsDyingList.Count; i++)
            {
                if (markAsDyingList[i].IsValid && ContainsShape(markAsDyingList[i].Shape))
                {
                    MarkAsDyingImmediately(markAsDyingList[i].Shape);
                }
            }
            markAsDyingList.Clear();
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

            foreach (Shape shape in shapes) shape.Recycle();
            shapes.Clear();
            dyingShapeCount = 0;
            killList.Clear();
            markAsDyingList.Clear();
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
            RegisterFactories();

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
                foreach (Shape shape in shapes)
                {
                    writer.Write(shape.OriginFactory.FactoryId);
                    writer.Write(shape.ShapeId);
                    writer.Write(shape.MaterialId);
                    shape.Save(writer);
                }
            });
        }

        public bool LoadGame()
        {
            if (IsLoading) return false;
            RegisterFactories();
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
                    for (int i = 0; i < count; i++)
                    {
                        int factoryId = reader.Version >= 5 ? reader.ReadInt() : 0;
                        int shapeId = reader.Version > 0 ? reader.ReadInt() : 0;
                        int materialId = reader.Version > 0 ? reader.ReadInt() : 0;
                        if (shapeFactories == null || factoryId < 0 || factoryId >= shapeFactories.Length
                            || !shapeFactories[factoryId] || !shapeFactories[factoryId].HasVariant(shapeId, materialId))
                        {
                            throw new InvalidDataException("保存された工場、形、または材質が見つかりません。");
                        }
                        Shape shape = shapeFactories[factoryId].Get(shapeId, materialId);
                        shape.Load(reader);
                    }
                    ResolveShapeInstances();
                }
                catch (Exception error) when (error is IOException || error is InvalidDataException)
                {
                    foreach (Shape shape in shapes) shape.Recycle();
                    shapes.Clear();
                    dyingShapeCount = 0;
                    killList.Clear();
                    markAsDyingList.Clear();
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
