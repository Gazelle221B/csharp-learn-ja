using UnityEngine;

namespace CSharpLearn.HexMap.BlendingCellColors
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
        public const float SolidFactor = 0.75f;
        public const float BlendFactor = 1f - SolidFactor;
        public static Vector3 GetFirstSolidCorner(HexDirection direction) => corners[(int)direction] * SolidFactor;
        public static Vector3 GetSecondSolidCorner(HexDirection direction) => corners[(int)direction + 1] * SolidFactor;
        public static Vector3 GetBridge(HexDirection direction) => (corners[(int)direction] + corners[(int)direction + 1]) * BlendFactor;
    }
}
