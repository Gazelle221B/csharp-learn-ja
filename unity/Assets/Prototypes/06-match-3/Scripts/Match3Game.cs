using System;
using System.Collections.Generic;
using Unity.Mathematics;
using UnityEngine;

namespace CSharpLearn.Prototypes.Match3
{
    public enum TileState { None, A, B, C, D, E, F, G }
    public enum MoveDirection { None, Up, Right, Down, Left }

    [Serializable]
    public struct Move
    {
        public int2 From, To;
        public MoveDirection Direction;
        public bool IsValid => Direction != MoveDirection.None;

        public Move(int2 from, MoveDirection direction)
        {
            From = from;
            Direction = direction;
            To = from + direction switch
            {
                MoveDirection.Up => new int2(0, 1),
                MoveDirection.Right => new int2(1, 0),
                MoveDirection.Down => new int2(0, -1),
                MoveDirection.Left => new int2(-1, 0),
                _ => int2.zero
            };
        }
    }

    [Serializable]
    public struct Match
    {
        public int2 Coordinates;
        public int Length;
        public bool Horizontal;
        public Match(int x, int y, int length, bool horizontal)
        {
            Coordinates = new int2(x, y);
            Length = length;
            Horizontal = horizontal;
        }
    }

    [Serializable]
    public struct TileDrop
    {
        public int2 Coordinates;
        public int FromY;
        public TileDrop(int x, int y, int distance)
        {
            Coordinates = new int2(x, y);
            FromY = y + distance;
        }
    }

    [Serializable]
    public struct SingleScore
    {
        public float2 Position;
        public int Value;
    }

    // 数字だけの盤面です。表示の移動や縮小を待たずに検証できます。
    public sealed class Match3Game : MonoBehaviour
    {
        [SerializeField] int width = 8, height = 8;
        [SerializeField] TileState[] cells;
        [SerializeField] List<Match> matches = new();
        [SerializeField] List<int2> cleared = new();
        [SerializeField] List<TileDrop> dropped = new();
        [SerializeField] List<SingleScore> scores = new();
        [SerializeField] Unity.Mathematics.Random random;
        [SerializeField] int totalScore, scoreMultiplier = 1;
        [SerializeField] bool needsFilling;
        [SerializeField] Move possibleMove;

        public int2 Size => new int2(width, height);
        public TileState this[int x, int y] => cells[y * width + x];
        public TileState this[int2 c] => this[c.x, c.y];
        public IReadOnlyList<int2> ClearedTileCoordinates => cleared;
        public IReadOnlyList<TileDrop> DroppedTiles => dropped;
        public IReadOnlyList<SingleScore> Scores => scores;
        public int TotalScore => totalScore;
        public bool HasMatches => matches.Count > 0;
        public bool NeedsFilling => needsFilling;
        public Move PossibleMove => possibleMove;
        public bool IsGameOver => !HasMatches && !needsFilling && !possibleMove.IsValid;
        public bool Contains(int2 c) => c.x >= 0 && c.y >= 0 && c.x < width && c.y < height;

        public void StartNewGame(int columns = 8, int rows = 8, uint seed = 1)
        {
            if (columns < 3 || rows < 3) throw new ArgumentOutOfRangeException(nameof(columns));
            width = columns;
            height = rows;
            cells = new TileState[width * height];
            random = new Unity.Mathematics.Random(seed == 0 ? 1u : seed);
            ResetProgress();
            do
            {
                FillGrid();
                possibleMove = FindMove();
            }
            while (!possibleMove.IsValid);
        }

        void ResetProgress()
        {
            totalScore = 0;
            scoreMultiplier = 1;
            needsFilling = false;
            matches.Clear();
            cleared.Clear();
            dropped.Clear();
            scores.Clear();
        }

        void FillGrid()
        {
            for (int y = 0; y < height; y++)
            {
                for (int x = 0; x < width; x++)
                {
                    // 候補から禁止色を取り除き、残りを同じ確率で選びます。
                    TileState horizontal = x > 1 && this[x - 1, y] == this[x - 2, y]
                        ? this[x - 1, y] : TileState.None;
                    TileState vertical = y > 1 && this[x, y - 1] == this[x, y - 2]
                        ? this[x, y - 1] : TileState.None;
                    int count = 7 - (horizontal != TileState.None ? 1 : 0)
                        - (vertical != TileState.None && vertical != horizontal ? 1 : 0);
                    int choice = random.NextInt(count);
                    for (TileState state = TileState.A; state <= TileState.G; state++)
                    {
                        if (state == horizontal || state == vertical) continue;
                        if (choice-- == 0) { Set(x, y, state); break; }
                    }
                }
            }
        }

        void Set(int x, int y, TileState value) => cells[y * width + x] = value;
        void Swap(int2 a, int2 b) => (cells[a.y * width + a.x], cells[b.y * width + b.x]) =
            (cells[b.y * width + b.x], cells[a.y * width + a.x]);

        public bool TryMove(Move move)
        {
            if (HasMatches || needsFilling || !move.IsValid || !Contains(move.From) || !Contains(move.To)
                || math.csum(math.abs(move.To - move.From)) != 1) return false;
            scoreMultiplier = 1;
            Swap(move.From, move.To);
            if (FindMatches()) return true;
            Swap(move.From, move.To);
            return false;
        }

        bool FindMatches()
        {
            matches.Clear();
            for (int y = 0; y < height; y++)
            {
                int start = 0;
                for (int x = 1; x <= width; x++)
                {
                    if (x < width && this[x, y] == this[start, y]) continue;
                    if (x - start >= 3 && this[start, y] != TileState.None)
                        matches.Add(new Match(start, y, x - start, true));
                    start = x;
                }
            }
            for (int x = 0; x < width; x++)
            {
                int start = 0;
                for (int y = 1; y <= height; y++)
                {
                    if (y < height && this[x, y] == this[x, start]) continue;
                    if (y - start >= 3 && this[x, start] != TileState.None)
                        matches.Add(new Match(x, start, y - start, false));
                    start = y;
                }
            }
            return HasMatches;
        }

        public void ProcessMatches()
        {
            if (!HasMatches) return;
            cleared.Clear();
            scores.Clear();
            foreach (Match match in matches)
            {
                int2 step = match.Horizontal ? new int2(1, 0) : new int2(0, 1);
                for (int i = 0; i < match.Length; i++)
                {
                    int2 c = match.Coordinates + step * i;
                    if (this[c] == TileState.None) continue;
                    Set(c.x, c.y, TileState.None);
                    cleared.Add(c);
                }
                var score = new SingleScore
                {
                    Position = match.Coordinates + (float2)step * (match.Length - 1) * 0.5f,
                    Value = match.Length * scoreMultiplier++
                };
                scores.Add(score);
                totalScore += score.Value;
            }
            matches.Clear();
            needsFilling = true;
        }

        public void DropTiles()
        {
            if (!needsFilling) return;
            dropped.Clear();
            for (int x = 0; x < width; x++)
            {
                int holes = 0;
                for (int y = 0; y < height; y++)
                {
                    if (this[x, y] == TileState.None) holes++;
                    else if (holes > 0)
                    {
                        Set(x, y - holes, this[x, y]);
                        dropped.Add(new TileDrop(x, y - holes, holes));
                    }
                }
                for (int h = 1; h <= holes; h++)
                {
                    Set(x, height - h, (TileState)random.NextInt(1, 8));
                    dropped.Add(new TileDrop(x, height - h, holes));
                }
            }
            needsFilling = false;
            if (!FindMatches()) possibleMove = FindMove();
        }

        // 試しの交換は直ちに戻します。得点や消去の一覧には触れません。
        public Move FindMove()
        {
            for (int y = 0; y < height; y++)
            {
                for (int x = 0; x < width; x++)
                {
                    var from = new int2(x, y);
                    foreach (MoveDirection direction in new[] { MoveDirection.Right, MoveDirection.Up })
                    {
                        var move = new Move(from, direction);
                        if (!Contains(move.To)) continue;
                        Swap(move.From, move.To);
                        bool found = MakesMatch(move.From) || MakesMatch(move.To);
                        Swap(move.From, move.To);
                        if (found) return move;
                    }
                }
            }
            return default;
        }

        bool MakesMatch(int2 c)
        {
            TileState state = this[c];
            if (state == TileState.None) return false;
            int horizontal = 1, vertical = 1;
            for (int x = c.x - 1; x >= 0 && this[x, c.y] == state; x--) horizontal++;
            for (int x = c.x + 1; x < width && this[x, c.y] == state; x++) horizontal++;
            for (int y = c.y - 1; y >= 0 && this[c.x, y] == state; y--) vertical++;
            for (int y = c.y + 1; y < height && this[c.x, y] == state; y++) vertical++;
            return horizontal >= 3 || vertical >= 3;
        }

        // 保存盤面の復元と、教材の具体例を同じ入口で扱います。下の行から渡します。
        public void LoadBoard(int columns, int rows, TileState[] values, uint seed = 1)
        {
            if (columns < 3 || rows < 3 || values.Length != columns * rows)
                throw new ArgumentException("Board size and tile count must agree.");
            foreach (TileState value in values)
                if (value < TileState.A || value > TileState.G) throw new ArgumentOutOfRangeException(nameof(values));
            width = columns;
            height = rows;
            cells = (TileState[])values.Clone();
            random = new Unity.Mathematics.Random(seed == 0 ? 1u : seed);
            ResetProgress();
            if (!FindMatches()) possibleMove = FindMove();
            else possibleMove = default;
        }
    }
}
