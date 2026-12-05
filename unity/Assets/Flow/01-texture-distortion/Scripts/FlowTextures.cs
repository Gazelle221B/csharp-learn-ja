using UnityEngine;

namespace CSharpLearn.Flow.TextureDistortion
{
    public static class FlowTextures
    {
        public static Texture2D Create(int kind, int size = 128)
        {
            // 向きと傾きは色補正しない数値として保存します。
            var texture = new Texture2D(size, size, TextureFormat.RGBA32, true, true)
            {
                name = "Generated Flow " + kind,
                wrapMode = TextureWrapMode.Repeat,
                filterMode = FilterMode.Bilinear
            };
            var pixels = new Color[size * size];
            for (int y = 0; y < size; y++)
            {
                for (int x = 0; x < size; x++)
                {
                    float u = (x + 0.5f) / size, v = (y + 0.5f) / size;
                    if (kind == 0)
                    {
                        float a = 2f * Mathf.PI * u, b = 2f * Mathf.PI * v;
                        Vector2 flow = new Vector2(0.5f * Mathf.Cos(b), 0.5f * Mathf.Sin(a));
                        pixels[x + y * size] = new Color(flow.x * 0.5f + 0.5f,
                            flow.y * 0.5f + 0.5f, flow.magnitude,
                            0.5f + 0.25f * Mathf.Sin(a + b));
                    }
                    else if (kind == 1)
                    {
                        const float step = 1f / 256f;
                        float dx = (Height(u + step, v) - Height(u - step, v)) / (2f * step) * 0.1f;
                        float dy = (Height(u, v + step) - Height(u, v - step)) / (2f * step) * 0.1f;
                        pixels[x + y * size] = new Color(0f, dy * 0.5f + 0.5f, Height(u, v), dx * 0.5f + 0.5f);
                    }
                    else if (kind == 2)
                    {
                        bool line = u * 8f % 1f < 0.08f || v * 8f % 1f < 0.08f;
                        pixels[x + y * size] = line ? Color.white : new Color(0.1f + u * 0.7f, 0.2f + v * 0.55f, 0.35f);
                    }
                    else
                    {
                        float h = Height(u, v);
                        pixels[x + y * size] = new Color(h, h, h);
                    }
                }
            }
            texture.SetPixels(pixels);
            texture.Apply();
            return texture;
        }

        static float Height(float u, float v)
        {
            // 整数周期の波を重ね、画像の左右と上下をつなぎます。
            float a = u * 2f * Mathf.PI, b = v * 2f * Mathf.PI;
            return 0.5f + 0.16f * Mathf.Sin(a + 2f * Mathf.Sin(b))
                + 0.1f * Mathf.Cos(2f * b - a) + 0.08f * Mathf.Sin(3f * a + 2f * b);
        }
    }
}
