using System;
using UnityEngine;
namespace CSharpLearn.HexMap.RegionsAndErosion
{
    [Serializable]
    public struct HexCoordinates
    {
        [SerializeField] int x, z;
        public int X => x;
        public int Y => -x - z;
        public int Z => z;
        public HexCoordinates(int x, int z)
        {
            this.x = x;
            this.z = z;
        }
        public static HexCoordinates FromOffsetCoordinates(int column, int row)
        {
            return new HexCoordinates(column - row / 2, row);
        }
        public static HexCoordinates FromPosition(Vector3 position)
        {
            float x = position.x / (HexMetrics.InnerRadius * 2f);
            float y = -x;
            float offset = position.z / (HexMetrics.OuterRadius * 3f);
            x -= offset;
            y -= offset;
            int ix = Mathf.RoundToInt(x);
            int iy = Mathf.RoundToInt(y);
            int iz = Mathf.RoundToInt(-x - y);
            if (ix + iy + iz != 0)
            {
                float dx = Mathf.Abs(x - ix);
                float dy = Mathf.Abs(y - iy);
                float dz = Mathf.Abs(-x - y - iz);
                if (dx > dy && dx > dz) ix = -iy - iz;
                else if (dz > dy) iz = -ix - iy;
            }
            return new HexCoordinates(ix, iz);
        }
        public int DistanceTo(HexCoordinates other) =>
            (Mathf.Abs(X - other.X) + Mathf.Abs(Y - other.Y) + Mathf.Abs(Z - other.Z)) / 2;

        public override string ToString() => $"({X}, {Y}, {Z})";
        public string ToStringOnSeparateLines() => $"{X}\n{Y}\n{Z}";
    }
}
