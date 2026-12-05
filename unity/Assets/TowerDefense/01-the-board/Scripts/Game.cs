using UnityEngine;

namespace CSharpLearn.TowerDefense.TheBoard
{
    public sealed class Game : MonoBehaviour
    {
        [SerializeField, Min(2)] int width = 11, height = 11;
        GameInput input;
        float nextSelectionTime;
        int selectedIndex;
        public GameBoard Board { get; private set; }
        public BoardView View { get; private set; }
        public Camera Camera { get; private set; }

        void OnEnable()
        {
            input = new GameInput();
            Configure(width, height);
        }

        public void Configure(int newWidth, int newHeight)
        {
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
        }

        public bool PerformPrimary(int index)
        {
            bool changed = Board.ToggleWall(index);
            View.Refresh();
            return changed;
        }

        public bool PerformAlternative(int index)
        {
            bool changed = Board.ToggleDestination(index);
            View.Refresh();
            return changed;
        }

        void Update()
        {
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
                if (Physics.Raycast(ray, out RaycastHit hit)) point = hit.point;
                else point = Vector3.positiveInfinity;
                GameTile tile = float.IsInfinity(point.x) ? null : Board.GetTile(
                    Mathf.FloorToInt(point.x + width * 0.5f), Mathf.FloorToInt(point.z + height * 0.5f));
                actionIndex = tile == null ? -1 : tile.Index;
            }
            if (input.Primary) PerformPrimary(actionIndex);
            else if (input.Alternative) PerformAlternative(actionIndex);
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
        }

        void OnDisable()
        {
            input?.Dispose();
            input = null;
        }
    }
}
