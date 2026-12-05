using UnityEngine;

namespace CSharpLearn.Flow.TextureDistortion
{
    public static class FlowMath
    {
        public static Vector3 FlowUVW(Vector2 uv, Vector2 flow, Vector2 jump,
            float offset, float tiling, float time, bool second)
        {
            float phase = second ? 0.5f : 0f;
            float progress = time + phase - Mathf.Floor(time + phase);
            Vector2 sample = (uv - flow * (progress + offset)) * tiling;
            sample += Vector2.one * phase + (time - progress) * jump;
            return new Vector3(sample.x, sample.y, 1f - Mathf.Abs(1f - 2f * progress));
        }

        public static Vector3 UnpackDerivativeHeight(Color data) =>
            new Vector3(data.a * 2f - 1f, data.g * 2f - 1f, data.b);

        public static Vector3 SurfaceNormal(Vector2 derivative) =>
            new Vector3(-derivative.x, -derivative.y, 1f).normalized;
    }
}
