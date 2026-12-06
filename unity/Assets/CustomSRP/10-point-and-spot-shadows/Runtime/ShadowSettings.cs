using System;
using UnityEngine;

namespace CSharpLearn.CustomSRP.PointAndSpotShadows
{
    [Serializable]
    public sealed class ShadowSettings
    {
        public enum FilterMode { PCF2, PCF3, PCF5, PCF7 }
        public enum CascadeBlend { Hard, Soft, Dither }
        [Min(0.01f)] public float MaxDistance = 40f;
        [Range(0.001f, 1f)] public float DistanceFade = 0.1f;
        public int AtlasSize = 1024;
        [Range(1, 4)] public int CascadeCount = 4;
        public Vector3 CascadeRatios = new(0.1f, 0.25f, 0.5f);
        [Range(0.001f, 1f)] public float CascadeFade = 0.1f;
        public FilterMode Filter = FilterMode.PCF3;
        public CascadeBlend Blend = CascadeBlend.Soft;
        public int OtherAtlasSize = 1024;
        public FilterMode OtherFilter = FilterMode.PCF2;

        public float DistanceStrength(float distance) =>
            Mathf.Clamp01((1f - distance / Mathf.Max(0.01f, MaxDistance)) / Mathf.Max(0.001f, DistanceFade));
        public static float Attenuation(float sample, float strength) => Mathf.Lerp(1f, sample, strength);
        public static int AtlasSplit(int tileCount) => tileCount <= 1 ? 1 : tileCount <= 4 ? 2 : 4;
        public static Vector2Int TileOffset(int index, int split) => new(index % split, index / split);
    }
}
