using UnityEngine;

namespace CSharpLearn.CustomSRP.RenderScale
{
    public static class CameraBufferSettings
    {
        public const float MinScale = 0.1f;
        public const float MaxScale = 2f;
        public enum RenderScaleMode { Inherit, Multiply, Override }
        public enum BicubicRescalingMode { Off, UpOnly, UpAndDown }

        public static Vector2Int GetBufferSize(int width, int height, float scale)
        {
            scale = Mathf.Clamp(scale, MinScale, MaxScale);
            if (scale >= 0.99f && scale <= 1.01f) scale = 1f;
            return new Vector2Int(
                Mathf.Max(1, (int)(width * scale)),
                Mathf.Max(1, (int)(height * scale)));
        }

        public static bool IsBicubicRescaling(BicubicRescalingMode mode, Vector2Int source, Vector2Int output)
        {
            return source != output && (mode == BicubicRescalingMode.UpAndDown ||
                (mode == BicubicRescalingMode.UpOnly && (source.x < output.x || source.y < output.y)));
        }
    }
}
