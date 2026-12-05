using UnityEngine;

namespace CSharpLearn.TowerDefense.Ballistics
{
    public enum GameTileContentType { Empty, Destination, Wall, SpawnPoint, Tower }

    public sealed class GameTile
    {
        public int Index { get; }
        public int X { get; }
        public int Y { get; }
        public Vector3 Position { get; }
        public GameTile North { get; internal set; }
        public GameTile East { get; internal set; }
        public GameTile South { get; internal set; }
        public GameTile West { get; internal set; }
        public GameTile NextOnPath { get; private set; }
        public int Distance { get; private set; } = int.MaxValue;
        public bool HasPath => Distance != int.MaxValue;
        public bool IsAlternative => ((X + Y) & 1) != 0;
        public GameTileContentType ContentType { get; internal set; }
        public TowerType TowerType { get; internal set; }
        public bool BlocksPath => ContentType == GameTileContentType.Wall || ContentType == GameTileContentType.Tower;
        public Vector3 PathDirection => NextOnPath == null ? Vector3.forward : NextOnPath.Position - Position;

        internal GameTile(int index, int x, int y, int width, int height)
        {
            Index = index;
            X = x;
            Y = y;
            Position = new Vector3(x - (width - 1) * 0.5f, 0f, y - (height - 1) * 0.5f);
        }

        internal void ClearPath()
        {
            Distance = int.MaxValue;
            NextOnPath = null;
        }

        internal void BecomeDestination()
        {
            Distance = 0;
            NextOnPath = null;
        }

        internal GameTile GrowPathTo(GameTile neighbor)
        {
            if (neighbor == null || neighbor.HasPath) return null;
            neighbor.Distance = Distance + 1;
            neighbor.NextOnPath = this;
            // 壁の中にいる敵も脱出できるよう、壁自身には出口を残します。
            return neighbor.BlocksPath ? null : neighbor;
        }
    }
}
