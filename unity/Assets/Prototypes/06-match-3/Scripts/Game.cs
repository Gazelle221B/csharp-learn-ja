using System;
using System.Collections.Generic;
using TMPro;
using Unity.Mathematics;
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.Rendering.Universal;

namespace CSharpLearn.Prototypes.Match3
{
    // 表示側だけが時間を数えます。盤面の数字は Match3Game が持ちます。
    public sealed class Game : MonoBehaviour
    {
        [Serializable]
        sealed class VisualTile
        {
            public Transform Body;
            public TileState State;
            public Vector3 From, To;
            public float Age, Duration;
            public bool Disappearing, Falling;
        }

        [Serializable]
        sealed class FloatingScore
        {
            public TextMeshPro Text;
            public float Age;
        }

        public bool ReadInput = true;
        public bool AutomaticPlay;
        public uint Seed;
        public Match3Game Board;
        public Camera View;
        [SerializeField] List<VisualTile> visuals = new();
        [SerializeField] List<FloatingScore> floatingScores = new();
        [SerializeField] List<Material> materials = new();
        [SerializeField] int[] tiles;
        [SerializeField] TextMeshPro totalScoreText, gameOverText;
        [SerializeField] VolumeProfile effects;
        [SerializeField] Transform cursor;
        [SerializeField] int2 selected;
        [SerializeField] float busyDuration, swapAge = -1f, floatingScoreZ;
        [SerializeField] int swapA, swapB;
        [SerializeField] Vector3 positionA, positionB;
        [SerializeField] bool rejectedSwap, built;
        bool dragging;
        Vector2 dragStart;

        public bool IsBusy => busyDuration > 0f;
        public bool IsPlaying => IsBusy || Board.HasMatches || Board.NeedsFilling || !Board.IsGameOver;
        public string StatusText => totalScoreText ? totalScoreText.text : "";
        public float BusyDuration => busyDuration;
        public const float SwapDuration = 0.25f;
        public const float DisappearDuration = 0.25f;
        public const float DropSpeed = 8f;
        public const float NewDropOffset = 2f;

        void Start()
        {
            if (!built) BuildScene();
            if (tiles == null) StartNewGame();
        }

        void Update()
        {
            if (!ReadInput) return;
            if (!IsPlaying)
            {
                if (GameInput.Restart) StartNewGame();
                return;
            }
            if (!IsBusy && !Board.HasMatches && !Board.NeedsFilling) HandleInput();
            Advance(Time.deltaTime);
        }

        void HandleInput()
        {
            if (AutomaticPlay) { DoMove(Board.PossibleMove); return; }
            int2 direction = GameInput.Direction;
            if (math.any(direction != 0))
            {
                if (GameInput.SwapHeld) DoMove(new Move(selected, GameInput.ToDirection(direction)));
                else selected = math.clamp(selected + direction, int2.zero, Board.Size - 1);
                cursor.localPosition = Position(selected.x, selected.y) + Vector3.forward * 0.45f;
            }
            if (!dragging && GameInput.PointerPressed)
            {
                dragStart = GameInput.Pointer;
                dragging = true;
            }
            else if (dragging && GameInput.PointerHeld)
            {
                if (!TryScreenToTile(dragStart, out float2 from)
                    || !TryScreenToTile(GameInput.Pointer, out float2 to)) return;
                float2 delta = to - from;
                MoveDirection moveDirection = delta.x > 0.5f ? MoveDirection.Right
                    : delta.x < -0.5f ? MoveDirection.Left : delta.y > 0.5f ? MoveDirection.Up
                    : delta.y < -0.5f ? MoveDirection.Down : MoveDirection.None;
                var move = new Move((int2)math.floor(from), moveDirection);
                if (move.IsValid && Board.Contains(move.From) && Board.Contains(move.To))
                {
                    DoMove(move);
                    dragging = false;
                }
            }
            else dragging = false;
        }

        public bool TryScreenToTile(Vector2 screen, out float2 tile)
        {
            Ray ray = View.ScreenPointToRay(screen);
            if (Mathf.Abs(ray.direction.z) < 0.00001f) { tile = default; return false; }
            float distance = -ray.origin.z / ray.direction.z;
            if (distance < 0f) { tile = default; return false; }
            Vector3 point = ray.GetPoint(distance);
            tile = new float2(point.x, point.y) + (float2)Board.Size * 0.5f;
            return true;
        }

        public void StartNewGame()
        {
            uint seed = Seed == 0 ? (uint)UnityEngine.Random.Range(1, int.MaxValue) : Seed;
            Board.StartNewGame(8, 8, seed);
            RefreshBoard();
        }

        public void Configure(int width, int height, TileState[] values, uint seed = 1)
        {
            if (!built) BuildScene();
            Board.LoadBoard(width, height, values, seed);
            RefreshBoard();
        }

        public void RefreshBoard()
        {
            foreach (VisualTile visual in visuals)
            {
                visual.Body.gameObject.SetActive(false);
                visual.Disappearing = visual.Falling = false;
            }
            foreach (FloatingScore score in floatingScores) score.Text.gameObject.SetActive(false);
            tiles = new int[Board.Size.x * Board.Size.y];
            for (int y = 0; y < Board.Size.y; y++)
                for (int x = 0; x < Board.Size.x; x++) tiles[Index(x, y)] = SpawnTile(Board[x, y], x, y);
            swapAge = -1f;
            busyDuration = 0f;
            floatingScoreZ = 0f;
            dragging = false;
            selected = int2.zero;
            cursor.localPosition = Position(0, 0) + Vector3.forward * 0.45f;
            totalScoreText.text = Board.TotalScore.ToString();
            gameOverText.gameObject.SetActive(Board.IsGameOver);
        }

        int Index(int x, int y) => y * Board.Size.x + x;
        Vector3 Position(float x, float y) => new Vector3(x - (Board.Size.x - 1) * 0.5f,
            y - (Board.Size.y - 1) * 0.5f, 0f);

        public bool DoMove(Move move)
        {
            if (IsBusy || Board.HasMatches || Board.NeedsFilling || !move.IsValid
                || !Board.Contains(move.From) || !Board.Contains(move.To)) return false;
            bool accepted = Board.TryMove(move);
            int from = Index(move.From.x, move.From.y), to = Index(move.To.x, move.To.y);
            swapA = tiles[from];
            swapB = tiles[to];
            positionA = visuals[swapA].Body.localPosition;
            positionB = visuals[swapB].Body.localPosition;
            swapAge = 0f;
            rejectedSwap = !accepted;
            busyDuration = SwapDuration * (accepted ? 1f : 2f);
            if (accepted) (tiles[from], tiles[to]) = (tiles[to], tiles[from]);
            return accepted;
        }

        public static Vector3 SwapPosition(Vector3 from, Vector3 to, float progress, bool front)
        {
            var position = Vector3.Lerp(from, to, progress);
            position.z += Mathf.Sin(Mathf.PI * progress) * (front ? -0.5f : 0.5f);
            return position;
        }

        public void Advance(float elapsed)
        {
            if (elapsed < 0f) throw new ArgumentOutOfRangeException(nameof(elapsed));
            UpdateVisuals(elapsed);
            if (busyDuration > 0f)
            {
                busyDuration = Mathf.Max(0f, busyDuration - elapsed);
                if (busyDuration > 0f) return;
            }
            if (Board.HasMatches) ProcessMatches();
            else if (Board.NeedsFilling) DropTiles();
            else gameOverText.gameObject.SetActive(Board.IsGameOver);
        }

        void ProcessMatches()
        {
            Board.ProcessMatches();
            foreach (int2 c in Board.ClearedTileCoordinates)
            {
                int index = Index(c.x, c.y);
                VisualTile tile = visuals[tiles[index]];
                tile.Age = 0f;
                tile.Disappearing = true;
                tiles[index] = -1;
            }
            busyDuration = DisappearDuration;
            totalScoreText.text = Board.TotalScore.ToString();
            foreach (SingleScore score in Board.Scores) ShowScore(score);
        }

        void DropTiles()
        {
            Board.DropTiles();
            foreach (TileDrop drop in Board.DroppedTiles)
            {
                int id = drop.FromY < Board.Size.y ? tiles[Index(drop.Coordinates.x, drop.FromY)]
                    : SpawnTile(Board[drop.Coordinates], drop.Coordinates.x, drop.FromY + NewDropOffset);
                tiles[Index(drop.Coordinates.x, drop.Coordinates.y)] = id;
                VisualTile tile = visuals[id];
                tile.From = tile.Body.localPosition;
                tile.To = Position(drop.Coordinates.x, drop.Coordinates.y);
                tile.Duration = (tile.From.y - tile.To.y) / DropSpeed;
                tile.Age = 0f;
                tile.Falling = true;
                busyDuration = Mathf.Max(busyDuration, tile.Duration);
            }
        }

        void UpdateVisuals(float elapsed)
        {
            if (swapAge >= 0f)
            {
                swapAge += elapsed;
                float duration = rejectedSwap ? SwapDuration * 2f : SwapDuration;
                float progress = Mathf.Clamp01(swapAge / SwapDuration);
                if (rejectedSwap && swapAge > SwapDuration) progress = Mathf.Clamp01(2f - swapAge / SwapDuration);
                visuals[swapA].Body.localPosition = SwapPosition(positionA, positionB, progress, true);
                visuals[swapB].Body.localPosition = SwapPosition(positionB, positionA, progress, false);
                if (swapAge >= duration)
                {
                    visuals[swapA].Body.localPosition = rejectedSwap ? positionA : positionB;
                    visuals[swapB].Body.localPosition = rejectedSwap ? positionB : positionA;
                    swapAge = -1f;
                }
            }
            foreach (VisualTile tile in visuals)
            {
                if (tile.Disappearing)
                {
                    tile.Age += elapsed;
                    tile.Body.localScale = Vector3.one * (0.78f * Mathf.Max(0f, 1f - tile.Age / DisappearDuration));
                    if (tile.Age >= DisappearDuration)
                    {
                        tile.Disappearing = false;
                        tile.Body.gameObject.SetActive(false);
                    }
                }
                if (tile.Falling)
                {
                    tile.Age += elapsed;
                    tile.Body.localPosition = Vector3.Lerp(tile.From, tile.To, tile.Age / tile.Duration);
                    if (tile.Age >= tile.Duration) tile.Falling = false;
                }
            }
            foreach (FloatingScore score in floatingScores)
            {
                if (!score.Text.gameObject.activeSelf) continue;
                score.Age += elapsed;
                score.Text.transform.localPosition += Vector3.up * (2f * elapsed);
                if (score.Age >= 0.5f) score.Text.gameObject.SetActive(false);
            }
        }

        int SpawnTile(TileState state, float x, float y)
        {
            int id = visuals.FindIndex(tile => tile.State == state && !tile.Body.gameObject.activeSelf);
            if (id < 0)
            {
                var body = GameObject.CreatePrimitive(PrimitiveType.Cube);
                body.name = "Tile " + state;
                body.transform.SetParent(transform, false);
                Destroy(body.GetComponent<Collider>());
                body.GetComponent<MeshRenderer>().sharedMaterial = materials[(int)state - 1];
                var label = CreateText(state.ToString(), body.transform, new Vector3(0f, 0f, -0.55f), 4.2f);
                label.color = Color.black;
                visuals.Add(new VisualTile { Body = body.transform, State = state });
                id = visuals.Count - 1;
            }
            VisualTile tile = visuals[id];
            tile.Body.gameObject.SetActive(true);
            tile.Body.localPosition = Position(x, y);
            tile.Body.localScale = Vector3.one * 0.78f;
            tile.Disappearing = tile.Falling = false;
            return id;
        }

        void ShowScore(SingleScore value)
        {
            FloatingScore score = floatingScores.Find(item => !item.Text.gameObject.activeSelf);
            if (score == null)
            {
                score = new FloatingScore { Text = CreateText("", transform, Vector3.zero, 7f) };
                score.Text.color = new Color(1f, 1f, 0.2f);
                if (score.Text.font)
                {
                    score.Text.outlineColor = Color.black;
                    score.Text.outlineWidth = 0.18f;
                }
                floatingScores.Add(score);
            }
            score.Age = 0f;
            score.Text.text = value.Value.ToString();
            score.Text.transform.localPosition = Position(value.Position.x, value.Position.y)
                + Vector3.back * (0.9f - floatingScoreZ);
            score.Text.gameObject.SetActive(true);
            floatingScoreZ = floatingScoreZ <= -0.02f ? 0f : floatingScoreZ - 0.001f;
        }

        public void BuildScene()
        {
            if (built) return;
            built = true;
            Board = GetComponent<Match3Game>();
            if (!Board) Board = gameObject.AddComponent<Match3Game>();
            View = Camera.main;
            if (!View)
            {
                View = new GameObject("Match 3 Camera").AddComponent<Camera>();
                View.transform.SetParent(transform, false);
                View.tag = "MainCamera";
            }
            View.transform.SetPositionAndRotation(new Vector3(0f, 0.7f, -20f), Quaternion.identity);
            View.orthographic = true;
            View.orthographicSize = 6.4f;
            View.clearFlags = CameraClearFlags.SolidColor;
            View.backgroundColor = new Color32(12, 19, 32, 255);
            View.allowHDR = true;
            View.GetUniversalAdditionalCameraData().renderPostProcessing = true;
            var volume = new GameObject("Match 3 Bloom").AddComponent<Volume>();
            volume.transform.SetParent(transform, false);
            volume.isGlobal = true;
            effects = ScriptableObject.CreateInstance<VolumeProfile>();
            volume.sharedProfile = effects;
            effects.Add<Bloom>().intensity.Override(0.15f);
            effects.Add<Tonemapping>().mode.Override(TonemappingMode.ACES);
            Color[] colors = { new Color(0.96f, 0.27f, 0.34f), new Color(1f, 0.63f, 0.2f),
                new Color(0.98f, 0.9f, 0.27f), new Color(0.25f, 0.85f, 0.53f),
                new Color(0.25f, 0.72f, 1f), new Color(0.55f, 0.4f, 0.95f), new Color(0.94f, 0.4f, 0.83f) };
            foreach (Color color in colors)
            {
                var material = new Material(Shader.Find("Universal Render Pipeline/Lit"));
                material.SetColor("_BaseColor", color);
                material.SetFloat("_Smoothness", 0.5f);
                materials.Add(material);
            }
            var light = new GameObject("Match 3 Light").AddComponent<Light>();
            light.transform.SetParent(transform, false);
            light.type = LightType.Directional;
            light.transform.rotation = Quaternion.Euler(30f, -25f, 0f);
            light.intensity = 1.4f;
            light.shadows = LightShadows.None;
            RenderSettings.ambientMode = AmbientMode.Flat;
            RenderSettings.ambientLight = Color.white * 0.5f;
            var ambient = new SphericalHarmonicsL2();
            ambient.AddAmbientLight(RenderSettings.ambientLight);
            RenderSettings.ambientProbe = ambient;
            totalScoreText = CreateText("0", transform, new Vector3(-6.3f, 0f, 0f), 9f);
            CreateText("SCORE", transform, new Vector3(-6.3f, 1.1f, 0f), 3f);
            gameOverText = CreateText("NO MORE\nMOVES\n<size=45%>SPACE / A", transform, new Vector3(6.1f, 0f, 0f), 5f);
            gameOverText.gameObject.SetActive(false);
            CreateText("MATCH 3", transform, new Vector3(-6.3f, 3f, 0f), 4.5f);
            CreateText("DRAG   |   SHIFT + ARROWS   |   A + D-PAD", transform, new Vector3(0f, -4.8f, 0f), 2.3f);
            var selection = GameObject.CreatePrimitive(PrimitiveType.Cube);
            selection.name = "Selected cell";
            selection.transform.SetParent(transform, false);
            selection.transform.localScale = new Vector3(0.98f, 0.98f, 0.08f);
            selection.GetComponent<MeshRenderer>().sharedMaterial = materials[4];
            Destroy(selection.GetComponent<Collider>());
            cursor = selection.transform;
        }

        static TextMeshPro CreateText(string value, Transform parent, Vector3 position, float size)
        {
            var text = new GameObject("Text " + value).AddComponent<TextMeshPro>();
            text.transform.SetParent(parent, false);
            text.transform.localPosition = position;
            text.text = value;
            text.fontSize = size;
            text.alignment = TextAlignmentOptions.Center;
            text.rectTransform.sizeDelta = new Vector2(10f, 3f);
            return text;
        }

        void OnDestroy()
        {
            foreach (Material material in materials) if (material) Destroy(material);
            if (effects) Destroy(effects);
        }
    }
}
