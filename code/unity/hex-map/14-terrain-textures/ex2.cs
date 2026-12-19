int[] strip = { 0, 2, 0 };
int[] corner = { 0, 2, 4 };
int[] fan = { 3, 3, 3 };
float third = 1f / 3f;

Show("辺の半分", new Vector3(30f, 3f, 45f), strip, [0.5f, 0.5f, 0f]);
Show("高い所", new Vector3(30f, 12f, 45f), strip, [0.5f, 0.5f, 0f]);
Show("Xへ50進む", new Vector3(80f, 3f, 45f), strip, [0.5f, 0.5f, 0f]);
Show("隣へ寄る", new Vector3(20f, 3f, 10f), strip, [0.2f, 0.8f, 0f]);
Show("角の中央", new Vector3(20f, 3f, 45f), corner, [third, third, third]);
Show("角の右寄り", new Vector3(-10f, 0f, -15f), corner, [0.1f, 0.2f, 0.7f]);
Show("扇", new Vector3(60f, 6f, -40f), fan, [1f, 0f, 0f]);

static void Show(string name,
    Vector3 position, int[] types, float[] weights)
{
    UV uv = Terrain.GetUV(position);
    Color c = Terrain.GetColor(position, types, weights);
    Console.WriteLine($"[{name}]");
    Print($"UV {uv.U:F2} {uv.V:F2}");
    Print($"色 {c.R:F3} {c.G:F3} {c.B:F3}");
}

// 小数点や負の符号が、環境で変わらないように表示する
static void Print(FormattableString text) =>
    Console.WriteLine(FormattableString.Invariant(text));

static class Terrain
{
    const float TextureScale = 0.02f;

    public static UV GetUV(Vector3 position)
    {
        return new UV(position.x * TextureScale, position.z * TextureScale);
    }

    public static Color GetColor(
        Vector3 position, int[] types, float[] weights)
    {
        UV uv = GetUV(position);
        Color sum = new Color(0f, 0f, 0f);
        for (int i = 0; i < 3; i++)
        {
            Color c = TextureArray.Sample(types[i], uv);
            sum.R += c.R * weights[i];
            sum.G += c.G * weights[i];
            sum.B += c.B * weights[i];
        }
        return sum;
    }
}

struct UV
{
    public float U, V;

    public UV(float u, float v)
    {
        U = u;
        V = v;
    }
}

struct Color
{
    public float R, G, B;

    public Color(float r, float g, float b)
    {
        R = r;
        G = g;
        B = b;
    }
}

// 計算用の五枚の画像。端まで来たら、同じ模様を繰り返す
static class TextureArray
{
    static readonly Color[] colors =
    {
        new Color(0.3f, 0.6f, 0.2f), new Color(0.8f, 0.7f, 0.4f),
        new Color(0.5f, 0.4f, 0.3f), new Color(0.6f, 0.6f, 0.7f),
        new Color(0.9f, 0.3f, 0.2f)
    };

    public static Color Sample(int index, UV uv)
    {
        bool right = uv.U - MathF.Floor(uv.U) >= 0.5f;
        bool top = uv.V - MathF.Floor(uv.V) >= 0.5f;
        float light = (right ? 1f : 0.6f) * (top ? 1f : 0.5f);
        Color c = colors[index];
        return new Color(c.R * light, c.G * light, c.B * light);
    }
}

// Unity の型の代わりに、ここだけの小さな型を用意しています。
struct Vector3
{
    public float x, y, z;

    public Vector3(float x, float y, float z)
    {
        this.x = x;
        this.y = y;
        this.z = z;
    }
}
