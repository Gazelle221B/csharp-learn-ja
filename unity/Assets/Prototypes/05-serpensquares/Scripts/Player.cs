using System;

namespace CSharpLearn.Prototypes.Serpensquares
{
    public sealed class Player : IDisposable
    {
        public Path Path { get; } = new Path();
        public Grid.Position Position { get; private set; }
        public bool CanKeepWalking { get; private set; }
        public int Score => Path.Length;
        public void StartNewGame(Grid.Position position)
        {
            Path.Clear();
            Position = position;
            CanKeepWalking = true;
        }
        public void Clear()
        {
            Path.Clear();
            CanKeepWalking = false;
        }
        public void Walk(Grid grid, int player)
        {
            Grid.Position p = Position;
            while (CanKeepWalking && grid.IsTileCreated(p))
                CanKeepWalking = grid.TryMoveThroughTile(ref p, Path, player);
            Position = p;
        }
        public void Dispose() => Path.Dispose();
    }
}
