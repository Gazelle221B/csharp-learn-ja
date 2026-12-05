using UnityEngine;

namespace CSharpLearn.Flow.DirectionalFlow
{
    public static class FlowTextures
    {
        public static Texture2D CreateFlow(int size = 128)
        {
            var texture = new Texture2D(size, size, TextureFormat.RGBA32, true, true);
            texture.name = "Generated directional flow RG and speed B";
            texture.wrapMode = TextureWrapMode.Repeat;
            for (int y = 0; y < size; y++)
                for (int x = 0; x < size; x++)
                {
                    float u = (x + 0.5f) / size, v = (y + 0.5f) / size;
                    float angle = 0.9f * Mathf.Sin(2f * Mathf.PI * u) + 0.6f * Mathf.Cos(2f * Mathf.PI * v);
                    float speed = 0.55f + 0.35f * Mathf.Sin(2f * Mathf.PI * (u + v));
                    texture.SetPixel(x, y, new Color(Mathf.Sin(angle) * 0.5f + 0.5f,
                        Mathf.Cos(angle) * 0.5f + 0.5f, speed, 1f));
                }
            texture.Apply();
            return texture;
        }

        public static Texture2D CreateRipples(int size = 256)
        {
            var texture = new Texture2D(size, size, TextureFormat.RGBA32, true, true);
            texture.name = "Generated derivative AG and height B";
            texture.wrapMode = TextureWrapMode.Repeat;
            for (int y = 0; y < size; y++)
                for (int x = 0; x < size; x++)
                {
                    float u = (x + 0.5f) / size, v = (y + 0.5f) / size;
                    float angle = 2f * Mathf.PI * (4f * v + 0.25f * Mathf.Sin(2f * Mathf.PI * u));
                    float height = 0.5f + 0.4f * Mathf.Sin(angle);
                    float dy = 0.4f * Mathf.Cos(angle) * 8f * Mathf.PI * 0.025f;
                    float dx = 0.4f * Mathf.Cos(angle) * Mathf.PI * Mathf.PI * Mathf.Cos(2f * Mathf.PI * u) * 0.025f;
                    texture.SetPixel(x, y, new Color(1f, dy * 0.5f + 0.5f, height, dx * 0.5f + 0.5f));
                }
            texture.Apply();
            return texture;
        }
    }
}
