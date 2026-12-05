using TMPro;
using UnityEngine;

namespace CSharpLearn.Prototypes.Minecomb
{
    public enum GameState { Playing, Failure, Success }

    public sealed class Game : MonoBehaviour
    {
        [SerializeField, Min(1)] int rows = 8, columns = 21;
        [SerializeField, Min(0)] int mines = 30;
        [SerializeField, Tooltip("Use zero for a different starting board each time.")] uint seed;
        [SerializeField] TextMeshPro minesText;
        [SerializeField] Camera view;
        Grid grid;
        GridVisualization visualization;
        readonly GameInput input = new GameInput();
        int selectedIndex, markedSureCount;
        bool generatedText;
        public Grid Board => grid;
        public GameState State { get; private set; }
        public int UnknownMines => mines - markedSureCount;
        public GridVisualization Visualization => visualization;
        public string StatusText => minesText ? minesText.text : string.Empty;

        void OnEnable()
        {
            grid = new Grid(rows, columns);
            visualization = new GridVisualization(grid);
            StartNewGame(seed == 0 ? (uint)Random.Range(1, int.MaxValue) : seed);
        }

        void OnDisable()
        {
            visualization?.Dispose();
            visualization = null;
            grid.Dispose();
        }

        public void Configure(int newRows, int newColumns, int newMines, uint newSeed)
        {
            OnDisable();
            rows = Mathf.Max(1, newRows);
            columns = Mathf.Max(1, newColumns);
            mines = Mathf.Clamp(newMines, 0, rows * columns);
            seed = newSeed;
            OnEnable();
        }

        public void StartNewGame(uint newSeed)
        {
            mines = Mathf.Clamp(mines, 0, grid.CellCount);
            grid.PlaceMines(mines, newSeed);
            markedSureCount = 0;
            State = GameState.Playing;
            selectedIndex = Mathf.Clamp(selectedIndex, 0, grid.CellCount - 1);
            visualization?.Refresh();
            UpdateText();
        }

        public void PerformAction(int index, bool reveal)
        {
            if (index < 0 || index >= grid.CellCount) return;
            if (State != GameState.Playing) StartNewGame((uint)Random.Range(1, int.MaxValue));
            visualization.AddRipple(GridVisualization.CellPosition(grid, index));
            if (reveal) Reveal(index);
            else Mark(index);
            visualization.Refresh();
            UpdateText();
        }

        void Mark(int index)
        {
            CellState state = grid[index];
            if ((state & CellState.Revealed) != 0) return;
            if ((state & CellState.MarkedSure) != 0)
            {
                grid[index] = (state & ~CellState.MarkedSure) | CellState.MarkedUnsure;
                markedSureCount--;
            }
            else if ((state & CellState.MarkedUnsure) != 0) grid[index] = state & ~CellState.MarkedUnsure;
            else
            {
                grid[index] = state | CellState.MarkedSure;
                markedSureCount++;
            }
        }

        void Reveal(int index)
        {
            CellState state = grid[index];
            if ((state & (CellState.Marked | CellState.Revealed)) != 0) return;
            grid.Reveal(index);
            if ((state & CellState.Mine) != 0)
            {
                State = GameState.Failure;
                grid.RevealMinesAndMistakes();
            }
            else if (grid.HiddenCellCount == mines) State = GameState.Success;
        }

        void UpdateText()
        {
            if (!minesText) return;
            if (generatedText) minesText.transform.position = new Vector3(0f, 0f, rows * 4f + 6f);
            minesText.text = State == GameState.Playing ? UnknownMines.ToString() : State.ToString().ToUpperInvariant();
        }

        void Start()
        {
            if (!view) view = Camera.main;
            if (!minesText)
            {
                minesText = new GameObject("Unknown mines").AddComponent<TextMeshPro>();
                generatedText = true;
                minesText.transform.SetParent(transform, false);
                minesText.transform.SetPositionAndRotation(new Vector3(0f, 0f, rows * 4f + 6f), Quaternion.Euler(90f, 0f, 0f));
                minesText.fontSize = 64f;
                minesText.alignment = TextAlignmentOptions.Center;
                minesText.color = Color.yellow;
                minesText.rectTransform.sizeDelta = new Vector2(70f, 8f);
            }
            UpdateText();
        }

        void Update()
        {
            if (grid.Rows != rows || grid.Columns != columns) Configure(rows, columns, mines, seed);
            Vector2Int step = input.SelectionStep();
            if (step != Vector2Int.zero)
            {
                int row = Mathf.Clamp(selectedIndex / columns + step.y, 0, rows - 1);
                int column = Mathf.Clamp(selectedIndex % columns + step.x, 0, columns - 1);
                selectedIndex = row * columns + column;
            }
            bool hasPointer = view && (input.PointerMoved || (UnityEngine.InputSystem.Mouse.current?.leftButton.wasPressedThisFrame ?? false)
                || (UnityEngine.InputSystem.Mouse.current?.rightButton.wasPressedThisFrame ?? false));
            bool valid = true;
            if (hasPointer) valid = GridVisualization.TryGetHitCell(grid, view.ScreenPointToRay(input.Pointer), out selectedIndex);
            if (valid && (input.Reveal || input.Mark)) PerformAction(selectedIndex, input.Reveal);
            visualization.Draw(Time.deltaTime, selectedIndex);
        }
    }
}
