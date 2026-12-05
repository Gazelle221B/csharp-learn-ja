using UnityEngine;

namespace CSharpLearn.TowerDefense.Scenarios
{
    public sealed class Game : MonoBehaviour
    {
        [SerializeField, Min(2)] int width = 11, height = 11;
        GameInput input;
        float nextSelectionTime;
        int selectedIndex;
        [SerializeField] GameScenario scenario;
        [SerializeField, Range(0, 100)] int startingPlayerHealth = 10;
        [SerializeField, Range(1f, 10f)] float playSpeed = 1f;
        GameScenario defaultScenario;
        EnemyWave defaultWave;
        GameScenario.State activeScenario;
        public int StartingPlayerHealth { get => startingPlayerHealth; set => startingPlayerHealth = Mathf.Max(0, value); }
        public int PlayerHealth { get; private set; }
        public float PlaySpeed { get => playSpeed; set => playSpeed = Mathf.Clamp(value, 1f, 10f); }
        public bool IsPaused { get; private set; }
        public GameOutcome LastOutcome { get; private set; }
        public int GamesStarted { get; private set; }
        public GameScenario.State ScenarioState => activeScenario;
        EnemyFactory enemyFactory;
        WarFactory warFactory;
        static Game instance;
        readonly GameBehaviorCollection nonEnemies = new GameBehaviorCollection();
        public GameBehaviorCollection NonEnemies => nonEnemies;
        public TowerType SelectedTowerType { get; set; }
        public static Shell SpawnShell()
        {
            Shell shell = instance.warFactory.Shell;
            instance.nonEnemies.Add(shell);
            return shell;
        }
        public static Explosion SpawnExplosion()
        {
            Explosion explosion = instance.warFactory.Explosion;
            instance.nonEnemies.Add(explosion);
            return explosion;
        }
        readonly EnemyCollection enemies = new EnemyCollection();
        public EnemyCollection Enemies => enemies;
        public bool AutomaticUpdate { get; set; } = true;
        public GameBoard Board { get; private set; }
        public BoardView View { get; private set; }
        public Camera Camera { get; private set; }

        void OnEnable()
        {
            instance = this;
            if (!warFactory)
            {
                warFactory = ScriptableObject.CreateInstance<WarFactory>();
                warFactory.Container = transform;
            }
            input = new GameInput();
            Configure(width, height);
        }

        public void Configure(int newWidth, int newHeight)
        {
            enemies.Clear();
            nonEnemies.Clear();
            if (!enemyFactory)
            {
                enemyFactory = ScriptableObject.CreateInstance<EnemyFactory>();
                enemyFactory.Container = transform;
            }
            width = Mathf.Max(2, newWidth);
            height = Mathf.Max(2, newHeight);
            Board = new GameBoard(width, height);
            selectedIndex = Board.Count / 2;
            if (!View)
            {
                var owner = new GameObject("Board");
                owner.transform.SetParent(transform, false);
                View = owner.AddComponent<BoardView>();
            }
            View.SelectedIndex = selectedIndex;
            View.Initialize(Board);
            Camera = UnityEngine.Camera.main;
            if (!Camera)
            {
                Camera = new GameObject("Main Camera").AddComponent<Camera>();
                Camera.tag = "MainCamera";
                Camera.transform.SetParent(transform, false);
                Camera.transform.position = new Vector3(0f, 12f, -7f);
                Camera.transform.LookAt(Vector3.zero);
                Camera.orthographic = true;
                Camera.orthographicSize = Mathf.Max(width, height) * 0.65f;
                Camera.clearFlags = CameraClearFlags.SolidColor;
                Camera.backgroundColor = new Color(0.08f, 0.12f, 0.16f);
            }
            if (!Object.FindAnyObjectByType<Light>())
            {
                var light = new GameObject("Sun").AddComponent<Light>();
                light.transform.SetParent(transform, false);
                light.type = LightType.Directional;
                light.transform.rotation = Quaternion.Euler(50f, -30f, 0f);
                light.intensity = 1.5f;
                light.shadows = LightShadows.Soft;
            }
            if (!scenario)
            {
                defaultWave = ScriptableObject.CreateInstance<EnemyWave>();
                defaultWave.Configure(
                    new EnemySpawnSequence(null, EnemyType.Small, 10, 0.5f),
                    new EnemySpawnSequence(null, EnemyType.Medium, 5, 1f),
                    new EnemySpawnSequence(null, EnemyType.Large, 1, 5f));
                defaultScenario = ScriptableObject.CreateInstance<GameScenario>();
                defaultScenario.Configure(new[] { defaultWave });
                scenario = defaultScenario;
            }
            LastOutcome = GameOutcome.None;
            ResetGame();
        }

        public void ConfigureScenario(GameScenario newScenario)
        {
            if (!newScenario) throw new System.ArgumentNullException(nameof(newScenario));
            scenario = newScenario;
            LastOutcome = GameOutcome.None;
            ResetGame();
        }

        public void EnemyReachedDestination() => PlayerHealth -= 1;

        public void TogglePause()
        {
            IsPaused = !IsPaused;
            Time.timeScale = IsPaused ? 0f : playSpeed;
        }

        public bool PerformPrimary(int index, bool modifier = false)
        {
            bool changed = modifier ? Board.ToggleTower(index, SelectedTowerType) : Board.ToggleWall(index);
            View.Refresh();
            return changed;
        }

        public bool PerformAlternative(int index, bool modifier = false)
        {
            bool changed = modifier ? Board.ToggleDestination(index) : Board.ToggleSpawnPoint(index);
            View.Refresh();
            return changed;
        }

        void Update()
        {
            if (!AutomaticUpdate) return;
            if (input.Pause) TogglePause();
            else Time.timeScale = IsPaused ? 0f : playSpeed;
            if (input.Restart) ResetGame();
            if (input.SelectLaser) SelectedTowerType = TowerType.Laser;
            else if (input.SelectMortar) SelectedTowerType = TowerType.Mortar;
            bool refresh = false;
            Vector2 move = input.Move;
            if (move.sqrMagnitude < 0.25f) nextSelectionTime = 0f;
            else if (Time.unscaledTime >= nextSelectionTime)
            {
                int x = selectedIndex % width, y = selectedIndex / width;
                if (Mathf.Abs(move.x) >= Mathf.Abs(move.y)) x = Mathf.Clamp(x + (move.x > 0f ? 1 : -1), 0, width - 1);
                else y = Mathf.Clamp(y + (move.y > 0f ? 1 : -1), 0, height - 1);
                selectedIndex = x + y * width;
                View.SelectedIndex = selectedIndex;
                nextSelectionTime = Time.unscaledTime + 0.18f;
                refresh = true;
            }
            int actionIndex = selectedIndex;
            if (input.MousePressed)
            {
                Ray ray = Camera.ScreenPointToRay(input.Pointer);
                Vector3 point;
                if (Physics.Raycast(ray, out RaycastHit hit, float.MaxValue, 1)) point = hit.point;
                else point = Vector3.positiveInfinity;
                GameTile tile = float.IsInfinity(point.x) ? null : Board.GetTile(
                    Mathf.FloorToInt(point.x + width * 0.5f), Mathf.FloorToInt(point.z + height * 0.5f));
                actionIndex = tile == null ? -1 : tile.Index;
            }
            if (input.Primary) PerformPrimary(actionIndex, input.Modifier);
            else if (input.Alternative) PerformAlternative(actionIndex, input.Modifier);
            if (input.TogglePaths)
            {
                Board.ShowPaths = !Board.ShowPaths;
                refresh = true;
            }
            if (input.ToggleGrid)
            {
                Board.ShowGrid = !Board.ShowGrid;
                refresh = true;
            }
            if (refresh) View.Refresh();
            Tick(Time.deltaTime);
        }

        public void Tick(float deltaTime)
        {
            if (PlayerHealth <= 0 && startingPlayerHealth > 0)
            {
                LastOutcome = GameOutcome.Defeat;
                Debug.Log("Defeat!");
                ResetGame();
            }
            if (!activeScenario.Progress(deltaTime) && enemies.Count == 0)
            {
                LastOutcome = GameOutcome.Victory;
                Debug.Log("Victory!");
                ResetGame();
                activeScenario.Progress(deltaTime);
            }
            enemies.GameUpdate(deltaTime);
            Physics.SyncTransforms();
            View.GameUpdate(deltaTime);
            nonEnemies.GameUpdate(deltaTime);
        }

        public Enemy SpawnEnemy(EnemyFactory factory = null, EnemyType type = EnemyType.Medium)
        {
            Enemy enemy = (factory ? factory : enemyFactory).Get(type);
            enemy.Owner = this;
            enemy.SpawnOn(Board.GetSpawnPoint(Random.Range(0, Board.SpawnPointCount)));
            enemies.Add(enemy);
            return enemy;
        }

        public void ResetGame()
        {
            enemies.Clear();
            nonEnemies.Clear();
            PlayerHealth = startingPlayerHealth;
            Board.Reset();
            View.Refresh();
            activeScenario = scenario.Begin(this);
            GamesStarted += 1;
        }

        void OnDisable()
        {
            input?.Dispose();
            input = null;
            Time.timeScale = 1f;
        }

        void OnDestroy()
        {
            if (enemyFactory) DestroyImmediate(enemyFactory);
            if (warFactory) DestroyImmediate(warFactory);
            if (defaultScenario) DestroyImmediate(defaultScenario);
            if (defaultWave) DestroyImmediate(defaultWave);
            if (instance == this) instance = null;
        }
    }
}
