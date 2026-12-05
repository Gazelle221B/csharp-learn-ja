using UnityEngine;

namespace CSharpLearn.Flow.DirectionalFlow
{
    public static class FlowMath
    {
        public static Vector2 DirectionalUV(Vector2 uv, Vector3 flow, float tiling, float time)
        {
            Vector2 direction = new Vector2(flow.x, flow.y).normalized;
            if (direction.sqrMagnitude == 0f) direction = Vector2.up;
            return new Vector2(direction.y * uv.x - direction.x * uv.y,
                direction.x * uv.x + direction.y * uv.y - time * flow.z) * tiling;
        }

        public static Vector2 RotateDerivative(Vector2 derivative, Vector2 direction)
        {
            direction.Normalize();
            if (direction.sqrMagnitude == 0f) direction = Vector2.up;
            return new Vector2(direction.y * derivative.x + direction.x * derivative.y,
                -direction.x * derivative.x + direction.y * derivative.y);
        }

        public static Vector4 Weights(Vector2 uv, float resolution, bool secondGrid)
        {
            Vector2 p = uv * resolution + Vector2.one * (secondGrid ? 0.25f : 0f);
            float x = Mathf.Abs(2f * (p.x - Mathf.Floor(p.x)) - 1f);
            float y = Mathf.Abs(2f * (p.y - Mathf.Floor(p.y)) - 1f);
            return new Vector4((1f - x) * (1f - y), x * (1f - y), (1f - x) * y, x * y);
        }

        public static Vector2 CellCenter(Vector2 uv, Vector2 cell, float resolution, bool secondGrid)
        {
            Vector2 offset = cell * 0.5f + Vector2.one * (secondGrid ? 0.25f : 0f);
            Vector2 shift = (Vector2.one - cell) * 0.5f - Vector2.one * (secondGrid ? 0.25f : 0f);
            Vector2 p = uv * resolution + offset;
            return (new Vector2(Mathf.Floor(p.x), Mathf.Floor(p.y)) + shift) / resolution;
        }
    }
}
