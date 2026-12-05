using UnityEngine;

namespace CSharpLearn.Prototypes.Serpensquares
{
    public sealed class Game : MonoBehaviour
    {
        [SerializeField, Min(1)] int columns = 9, rows = 5;
        [SerializeField] uint seed;
        readonly GameInput input = new GameInput();
        Player[] players;
        Grid grid;
        GridVisualization visualization;
        public bool ReadInput { get; set; } = true;
        public bool IsPlaying { get; private set; }
        public int ActivePlayerCount { get; private set; }
        public int CurrentPlayerIndex { get; private set; }
        public Grid Board => grid;
        public Player GetPlayer(int index) => players[index];
        public GridVisualization Visualization => visualization;

        void OnEnable()
        {
            grid = new Grid(columns, rows);
            players = new[] { new Player(), new Player(), new Player(), new Player() };
        }

        void Start() => BuildScene();
        public void BuildScene()
        {
            if (visualization != null) return;
            visualization = new GridVisualization(this);
        }

        public void Configure(int newColumns, int newRows, uint newSeed)
        {
            columns = Mathf.Max(1, newColumns);
            rows = Mathf.Max(1, newRows);
            seed = newSeed;
            grid = new Grid(columns, rows);
            foreach (Player player in players) player.Clear();
            ActivePlayerCount = 0;
            IsPlaying = false;
        }

        public void StartNewGame(int playerCount)
        {
            foreach (Player player in players) player.Clear();
            ActivePlayerCount = Mathf.Clamp(playerCount, 1, 4);
            CurrentPlayerIndex = 0;
            grid.StartNewGame(seed == 0 ? (uint)Random.Range(1, int.MaxValue) : seed);
            for (int i = 0; i < ActivePlayerCount; i++)
            {
                int direction = i == 1 && ActivePlayerCount == 2 ? 2 : i;
                players[i].StartNewGame(grid.GetStartPosition(direction));
            }
            IsPlaying = true;
            grid.CreateTile(players[0].Position);
        }

        public void RotateTile(bool clockwise)
        {
            if (IsPlaying) grid.RotateTile(players[CurrentPlayerIndex].Position, clockwise);
        }

        public void PlaceTile()
        {
            if (!IsPlaying) return;
            int first = CurrentPlayerIndex;
            int next = first;
            do
            {
                players[next].Walk(grid, next);
                next = (next + 1) % ActivePlayerCount;
            }
            while (next != first);
            do { next = (next + 1) % ActivePlayerCount; }
            while (next != first && !players[next].CanKeepWalking);
            CurrentPlayerIndex = next;
            IsPlaying = players[next].CanKeepWalking;
            if (IsPlaying) grid.CreateTile(players[next].Position);
        }

        public void Advance(float dt)
        {
            // 全員へ先に仕事を渡すと、完了を待つ間も別の人の計算が進められます。
            for (int i = 0; i < ActivePlayerCount; i++) players[i].Path.Schedule(dt);
            for (int i = 0; i < ActivePlayerCount; i++) players[i].Path.Complete();
        }

        void Update()
        {
            if (ReadInput)
            {
                if (!IsPlaying)
                {
                    int count = input.PlayerCount();
                    if (count > 0) StartNewGame(count);
                }
                else if (input.Place) PlaceTile();
                else if (input.Clockwise) RotateTile(true);
                else if (input.Counterclockwise) RotateTile(false);
            }
            Advance(Time.deltaTime);
            visualization?.Draw();
        }

        void OnDisable()
        {
            visualization?.Dispose();
            visualization = null;
            if (players != null) foreach (Player player in players) player.Dispose();
            ActivePlayerCount = 0;
            IsPlaying = false;
        }
    }
}
