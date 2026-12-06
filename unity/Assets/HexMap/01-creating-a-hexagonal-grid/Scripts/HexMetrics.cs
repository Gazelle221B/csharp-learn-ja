using UnityEngine;

namespace CSharpLearn.HexMap.CreatingAHexagonalGrid
{
    public static class HexMetrics
    {
        public const float OuterRadius = 10f;
        public const float InnerRadius = OuterRadius * 0.866025404f;
        static readonly Vector3[] corners =
        {
            new(0f, 0f, OuterRadius),
            new(InnerRadius, 0f, 0.5f * OuterRadius),
            new(InnerRadius, 0f, -0.5f * OuterRadius),
            new(0f, 0f, -OuterRadius),
            new(-InnerRadius, 0f, -0.5f * OuterRadius),
            new(-InnerRadius, 0f, 0.5f * OuterRadius),
            new(0f, 0f, OuterRadius)
        };
        public static Vector3 GetCorner(int index) => corners[index];
        public static Vector3 Position(int column, int row)
        {
            return new Vector3((column + row * 0.5f - row / 2) * (InnerRadius * 2f),
                0f, row * (OuterRadius * 1.5f));
        }

    }
}
