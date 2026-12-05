using UnityEngine;

namespace CSharpLearn.Flow.LookingThroughWater
{
    public static class WaterMath
    {
        public static float DepthDifference(float backgroundDepth, float surfaceDepth) =>
            backgroundDepth - surfaceDepth;

        public static float Visibility(float density, float depth) =>
            Mathf.Pow(2f, -density * Mathf.Max(0f, depth));

        public static Color Fog(Color background, Color water, float density, float depth) =>
            Color.Lerp(water, background, Visibility(density, depth));

        public static Vector2 RefractionOffset(Vector2 normal, float strength, float aspect,
            float surfaceDepth, float firstDepthDifference)
        {
            Vector2 offset = normal * strength;
            offset.y *= aspect;
            return offset * Mathf.Clamp01(firstDepthDifference) / surfaceDepth;
        }

        public static Vector2 AlignTexel(Vector2 uv, Vector2Int size) => new Vector2(
            (Mathf.Floor(uv.x * size.x) + 0.5f) / size.x,
            (Mathf.Floor(uv.y * size.y) + 0.5f) / size.y);
    }
}
