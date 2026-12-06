using UnityEngine;
namespace CSharpLearn.HexMap.Wrapping
{
    public static class HexMetrics {
        public const int ChunkSizeX = 5, ChunkSizeZ = 5;
        public const float StreamBedElevationOffset = -1.75f;
        public const float WaterElevationOffset = -0.5f;
        public const float InnerToOuter = 1f / 0.866025404f;
        public static Vector3 GetSolidEdgeMiddle(HexDirection direction) =>
            (GetFirstSolidCorner(direction) + GetSecondSolidCorner(direction)) * 0.5f;
        public const float OuterRadius = 10f;
        public const float InnerRadius = OuterRadius * 0.866025404f;
        public const float InnerDiameter = InnerRadius * 2f;
        public static int WrapSize;
        public static bool Wrapping => WrapSize > 0;
        public const float WaterFactor = 0.6f;
        public static Vector3 GetFirstWaterCorner(HexDirection direction) => corners[(int)direction] * WaterFactor;
        public static Vector3 GetSecondWaterCorner(HexDirection direction) => corners[(int)direction + 1] * WaterFactor;
        public static Vector3 GetWaterBridge(HexDirection direction) =>
            (corners[(int)direction] + corners[(int)direction + 1]) * (1f - WaterFactor);
        public const float SolidFactor = 0.8f;
        public const float BlendFactor = 1f - SolidFactor;
        public const float ElevationStep = 3f;
        public const int TerracesPerSlope = 2;
        public const int TerraceSteps = TerracesPerSlope * 2 + 1;
        public const float HorizontalTerraceStepSize = 1f / TerraceSteps;
        public const float VerticalTerraceStepSize = 1f / (TerracesPerSlope + 1);
        public const float CellPerturbStrength = 4f;
        public const float ElevationPerturbStrength = 1.5f;
        public const float NoiseScale = 0.003f;
        static readonly Vector3[] corners = {
            new Vector3(0f, 0f, OuterRadius),
            new Vector3(InnerRadius, 0f, 0.5f * OuterRadius),
            new Vector3(InnerRadius, 0f, -0.5f * OuterRadius),
            new Vector3(0f, 0f, -OuterRadius),
            new Vector3(-InnerRadius, 0f, -0.5f * OuterRadius),
            new Vector3(-InnerRadius, 0f, 0.5f * OuterRadius),
            new Vector3(0f, 0f, OuterRadius)
        };
        public const int HashGridSize = 256;
        public const float HashGridScale = 0.25f;
        static HexHash[] hashGrid;
        static readonly float[][] featureThresholds =
        {
            new[] { 0f, 0f, 0.4f },
            new[] { 0f, 0.4f, 0.6f },
            new[] { 0.4f, 0.6f, 0.8f }
        };

        public static float[] GetFeatureThresholds(int level) => featureThresholds[level];

        public static void InitializeHashGrid(int seed) => hashGrid = CreateHashGrid(seed);

        internal static HexHash[] CreateHashGrid(int seed)
        {
            var values = new HexHash[HashGridSize * HashGridSize];
            Random.State previous = Random.state;
            Random.InitState(seed);
            for (int i = 0; i < values.Length; i++) values[i] = HexHash.Create();
            Random.state = previous;
            return values;
        }

        internal static void UseHashGrid(HexHash[] values) => hashGrid = values;

        public static HexHash SampleHashGrid(Vector3 position)
        {
            int x = (int)(position.x * HashGridScale) % HashGridSize;
            int z = (int)(position.z * HashGridScale) % HashGridSize;
            if (x < 0) x += HashGridSize;
            if (z < 0) z += HashGridSize;
            return hashGrid[x + z * HashGridSize];
        }

        public const float WallHeight = 4f;
        public const float WallYOffset = -1f;
        public const float WallTowerThreshold = 0.5f;
        public const float BridgeDesignLength = 7f;
        public const float WallThickness = 0.75f;
        public const float WallElevationOffset = VerticalTerraceStepSize;

        public static Vector3 WallLerp(Vector3 near, Vector3 far)
        {
            near.x = Mathf.Lerp(near.x, far.x, 0.5f);
            near.z = Mathf.Lerp(near.z, far.z, 0.5f);
            float heightFraction = near.y < far.y ? WallElevationOffset : 1f - WallElevationOffset;
            near.y = Mathf.Lerp(near.y, far.y, heightFraction) + WallYOffset;
            return near;
        }

        public static Vector3 WallThicknessOffset(Vector3 near, Vector3 far)
        {
            Vector3 offset = far - near;
            offset.y = 0f;
            return offset.normalized * (WallThickness * 0.5f);
        }

        public static Texture2D NoiseSource;
        public static Vector4 SampleNoise (Vector3 position, float positionScale = 1f) {
            // Match positions on both copies of the seam, including negative corners.
            if (Wrapping)
                position.x = Mathf.Repeat(position.x + InnerRadius, WrapSize * InnerDiameter) - InnerRadius;
            Vector4 sample = NoiseSource.GetPixelBilinear(
                position.x * NoiseScale * positionScale,
                position.z * NoiseScale * positionScale
            );
            if (Wrapping && position.x < InnerDiameter * 1.5f)
            {
                Vector4 other = NoiseSource.GetPixelBilinear(
                    (position.x + WrapSize * InnerDiameter) * NoiseScale * positionScale,
                    position.z * NoiseScale * positionScale);
                sample = Vector4.Lerp(other, sample, position.x / InnerDiameter - 0.5f);
            }
            return sample;
        }
        public static Vector3 GetCorner(int index) => corners[index];
        public static Vector3 Position(int column, int row)
        {
            return new Vector3((column + row * 0.5f - row / 2) * InnerDiameter,
                0f, row * (OuterRadius * 1.5f));
        }
        public static Vector3 GetFirstCorner (HexDirection direction) {
            return corners[(int)direction];
        }
        public static Vector3 GetSecondCorner (HexDirection direction) {
            return corners[(int)direction + 1];
        }
        public static Vector3 GetFirstSolidCorner (HexDirection direction) {
            return corners[(int)direction] * SolidFactor;
        }
        public static Vector3 GetSecondSolidCorner (HexDirection direction) {
            return corners[(int)direction + 1] * SolidFactor;
        }
        public static Vector3 GetBridge (HexDirection direction) {
            return (corners[(int)direction] + corners[(int)direction + 1]) *
                BlendFactor;
        }
        public static Vector3 TerraceLerp (Vector3 a, Vector3 b, int step) {
            float h = step * HexMetrics.HorizontalTerraceStepSize;
            a.x += (b.x - a.x) * h;
            a.z += (b.z - a.z) * h;
            float v = ((step + 1) / 2) * HexMetrics.VerticalTerraceStepSize;
            a.y += (b.y - a.y) * v;
            return a;
        }
        public static Color TerraceLerp (Color a, Color b, int step) {
            float h = step * HexMetrics.HorizontalTerraceStepSize;
            return Color.Lerp(a, b, h);
        }
        public static HexEdgeType GetEdgeType (int elevation1, int elevation2) {
            if (elevation1 == elevation2) {
                return HexEdgeType.Flat;
            }
            int delta = elevation2 - elevation1;
            if (delta == 1 || delta == -1) {
                return HexEdgeType.Slope;
            }
            return HexEdgeType.Cliff;
        }
        public static Vector3 Perturb(Vector3 position)
        {
            Vector4 sample = SampleNoise(position);
            position.x += (sample.x * 2f - 1f) * CellPerturbStrength;
            position.z += (sample.z * 2f - 1f) * CellPerturbStrength;
            return position;
        }
    }
}
