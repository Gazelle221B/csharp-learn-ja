// Adapted from Jasper Flick, Catlike Coding Advanced Rendering 7 (Triplanar Mapping). Code license: MIT-0.
using UnityEngine;

namespace CSharpLearn.AdvancedRendering.TriplanarMapping
{
    // 第7回で使う画像を、その場で作ります（原文の大理石や回路の画像の代わりです）。
    // どの画像も、右の端と左の端、上の端と下の端がつながるので、繰り返して並べても継ぎ目が出ません。
    // 法線マップは、R に横の傾き、G に縦の傾き、B に上向きの成分を入れ、A は 1 にします。
    public static class TriplanarTextures
    {
        // 向きを確かめるための画像です。4 × 4 のマスの色が、右へ行くほど赤く、上へ行くほど緑になり、左下のマスに「F」を描きます。
        // F は左右や上下を裏返すと形が変わるので、模様が裏返って映っていないかが分かります。
        public static Texture2D TestPattern(int size = 128)
        {
            var texture = New(size, false, "Test pattern");
            var pixels = new Color[size * size];
            int cell = size / 4;
            for (int y = 0; y < size; y++)
            {
                for (int x = 0; x < size; x++)
                {
                    int cx = x / cell, cy = y / cell;
                    var color = new Color(0.25f + 0.2f * cx, 0.3f + 0.17f * cy, 0.75f - 0.1f * (cx + cy) * 0.5f);
                    int lx = x % cell, ly = y % cell;
                    if (lx == 0 || ly == 0) color = new Color(0.08f, 0.09f, 0.12f);
                    if (cx == 0 && cy == 0 && IsLetterF(lx, ly, cell)) color = Color.white;
                    pixels[y * size + x] = color;
                }
            }
            return Finish(texture, pixels);
        }

        // マスの中の「F」です。縦の棒と、上と真ん中の横の棒でできています（左下が (0, 0)）。
        static bool IsLetterF(int x, int y, int cell)
        {
            float u = x / (float)cell, v = y / (float)cell;
            bool stem = u >= 0.25f && u < 0.4f && v >= 0.15f && v < 0.85f;
            bool top = u >= 0.25f && u < 0.78f && v >= 0.7f && v < 0.85f;
            bool middle = u >= 0.25f && u < 0.65f && v >= 0.45f && v < 0.58f;
            return stem || top || middle;
        }

        // 丸い石を敷きつめた画像です。albedo（色）、mohs（R 金属 0・G くぼみ・B 高さ・A なめらかさ）、normal（法線）を返します。
        public static (Texture2D albedo, Texture2D mohs, Texture2D normal) Stones(int size = 256, int seed = 7)
        {
            const int cells = 5;
            var heights = new float[size * size];
            var tint = new float[size * size];
            for (int y = 0; y < size; y++)
            {
                for (int x = 0; x < size; x++)
                {
                    float u = (x + 0.5f) / size * cells, v = (y + 0.5f) / size * cells;
                    Cells(u, v, cells, seed, out float f1, out float f2, out float id);
                    // 2番目に近い点との差が小さい所は、石と石のすき間です。
                    float gap = Mathf.Clamp01((f2 - f1) * 2.2f);
                    float h = Mathf.SmoothStep(0f, 1f, gap) * (0.8f + 0.2f * Fbm(u * 2f, v * 2f, cells * 2, seed));
                    heights[y * size + x] = h;
                    tint[y * size + x] = id;
                }
            }
            var albedo = New(size, false, "Stones albedo");
            var mohs = New(size, true, "Stones MOHS");
            var colors = new Color[size * size];
            var values = new Color[size * size];
            for (int i = 0; i < colors.Length; i++)
            {
                float h = heights[i], id = tint[i];
                var stone = Color.Lerp(new Color(0.48f, 0.44f, 0.4f), new Color(0.66f, 0.62f, 0.55f), id);
                colors[i] = Color.Lerp(new Color(0.12f, 0.11f, 0.1f), stone, Mathf.Clamp01(h * 1.6f));
                values[i] = new Color(0f, Mathf.Lerp(0.45f, 1f, h), h, Mathf.Lerp(0.15f, 0.5f, h));
            }
            return (Finish(albedo, colors), Finish(mohs, values), NormalMap(heights, size, 6f, "Stones normals"));
        }

        // 草の画像です（上を向いた面だけに使います）。
        public static (Texture2D albedo, Texture2D mohs, Texture2D normal) Grass(int size = 256, int seed = 3)
        {
            var heights = new float[size * size];
            for (int y = 0; y < size; y++)
            {
                for (int x = 0; x < size; x++)
                {
                    float u = (x + 0.5f) / size * 8f, v = (y + 0.5f) / size * 8f;
                    heights[y * size + x] = Fbm(u, v, 8, seed);
                }
            }
            var albedo = New(size, false, "Grass albedo");
            var mohs = New(size, true, "Grass MOHS");
            var colors = new Color[size * size];
            var values = new Color[size * size];
            for (int i = 0; i < colors.Length; i++)
            {
                float h = heights[i];
                colors[i] = Color.Lerp(new Color(0.16f, 0.3f, 0.08f), new Color(0.45f, 0.62f, 0.2f), h);
                values[i] = new Color(0f, Mathf.Lerp(0.6f, 1f, h), h, 0.15f);
            }
            return (Finish(albedo, colors), Finish(mohs, values), NormalMap(heights, size, 3f, "Grass normals"));
        }

        // どこも同じ値の小さな画像です。テストで使います。linear なら、色の空間の変換をせずに値をそのまま読みます。
        public static Texture2D Solid(Color color, bool linear, string name = "Solid")
        {
            var texture = New(4, linear, name);
            var pixels = new Color[16];
            for (int i = 0; i < pixels.Length; i++) pixels[i] = color;
            return Finish(texture, pixels);
        }

        // 右へ行くほど赤くなる画像です（赤 ＝ U）。模様が裏返っているかを、左右の赤さの差で調べます。
        public static Texture2D RedRamp(int size = 64)
        {
            var texture = New(size, true, "Red ramp");
            texture.wrapMode = TextureWrapMode.Repeat;
            var pixels = new Color[size * size];
            for (int y = 0; y < size; y++)
            {
                for (int x = 0; x < size; x++) pixels[y * size + x] = new Color((x + 0.5f) / size, 0f, 0f, 1f);
            }
            return Finish(texture, pixels);
        }

        // どこも同じ向きに傾いた法線マップです（tilt は横の傾き）。テストで使います。
        public static Texture2D TiltedNormals(float tilt)
        {
            var normal = new Vector3(tilt, 0f, 1f).normalized;
            return Solid(new Color(normal.x * 0.5f + 0.5f, normal.y * 0.5f + 0.5f, normal.z * 0.5f + 0.5f, 1f), true, "Tilted normals");
        }

        // 高さの画像から、法線マップを作ります。高さの差（となりの2画素の差）から傾きを求めます。
        public static Texture2D NormalMap(float[] heights, int size, float strength, string name)
        {
            var texture = New(size, true, name);
            var pixels = new Color[size * size];
            for (int y = 0; y < size; y++)
            {
                for (int x = 0; x < size; x++)
                {
                    float dx = heights[y * size + (x + 1) % size] - heights[y * size + (x + size - 1) % size];
                    float dy = heights[((y + 1) % size) * size + x] - heights[((y + size - 1) % size) * size + x];
                    var n = new Vector3(-dx * strength, -dy * strength, 1f).normalized;
                    pixels[y * size + x] = new Color(n.x * 0.5f + 0.5f, n.y * 0.5f + 0.5f, n.z * 0.5f + 0.5f, 1f);
                }
            }
            return Finish(texture, pixels);
        }

        static Texture2D New(int size, bool linear, string name) =>
            new Texture2D(size, size, TextureFormat.RGBA32, true, linear)
            {
                name = name,
                wrapMode = TextureWrapMode.Repeat,
                filterMode = FilterMode.Trilinear,
                anisoLevel = 4,
            };

        static Texture2D Finish(Texture2D texture, Color[] pixels)
        {
            texture.SetPixels(pixels);
            texture.Apply(true);
            return texture;
        }

        // ---- つながる雑音 ----------------------------------------------------------------------------------

        static float Hash(int x, int y, int seed)
        {
            uint h = (uint)(x * 374761393 + y * 668265263 + seed * 2147483647);
            h = (h ^ (h >> 13)) * 1274126177u;
            h ^= h >> 16;
            return (h & 0xffffff) / (float)0x1000000;
        }

        // period ごとに同じ値に戻る、なめらかな雑音です。
        static float ValueNoise(float x, float y, int period, int seed)
        {
            int x0 = Mathf.FloorToInt(x), y0 = Mathf.FloorToInt(y);
            float tx = x - x0, ty = y - y0;
            tx = tx * tx * (3f - 2f * tx);
            ty = ty * ty * (3f - 2f * ty);
            float Corner(int cx, int cy) => Hash(((cx % period) + period) % period, ((cy % period) + period) % period, seed);
            float a = Mathf.Lerp(Corner(x0, y0), Corner(x0 + 1, y0), tx);
            float b = Mathf.Lerp(Corner(x0, y0 + 1), Corner(x0 + 1, y0 + 1), tx);
            return Mathf.Lerp(a, b, ty);
        }

        static float Fbm(float x, float y, int period, int seed)
        {
            float sum = 0f, amplitude = 0.5f, total = 0f;
            for (int octave = 0; octave < 3; octave++)
            {
                sum += ValueNoise(x, y, period, seed + octave) * amplitude;
                total += amplitude;
                x *= 2f;
                y *= 2f;
                period *= 2;
                amplitude *= 0.5f;
            }
            return sum / total;
        }

        // 1マスに1つずつ点を散らし、一番近い点と2番目に近い点までの距離を求めます（マスの数 cells ごとにつながります）。
        static void Cells(float u, float v, int cells, int seed, out float f1, out float f2, out float id)
        {
            f1 = f2 = 10f;
            id = 0f;
            int cu = Mathf.FloorToInt(u), cv = Mathf.FloorToInt(v);
            for (int j = -1; j <= 1; j++)
            {
                for (int i = -1; i <= 1; i++)
                {
                    int x = cu + i, y = cv + j;
                    int wx = ((x % cells) + cells) % cells, wy = ((y % cells) + cells) % cells;
                    float px = x + 0.15f + 0.7f * Hash(wx, wy, seed), py = y + 0.15f + 0.7f * Hash(wx, wy, seed + 17);
                    float d = Mathf.Sqrt((px - u) * (px - u) + (py - v) * (py - v));
                    if (d < f1)
                    {
                        f2 = f1;
                        f1 = d;
                        id = Hash(wx, wy, seed + 31);
                    }
                    else if (d < f2)
                    {
                        f2 = d;
                    }
                }
            }
        }
    }
}
