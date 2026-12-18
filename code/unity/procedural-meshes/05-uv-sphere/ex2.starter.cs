UVSphere small = new UVSphere(1);
Console.WriteLine("[解像度 1]");
small.ShowColumn(1);
small.ShowColumn(4);
small.ShowTotal();

UVSphere large = new UVSphere(2);
Console.WriteLine("[解像度 2]");
large.ShowColumn(1);
large.ShowColumn(2);
large.ShowTotal();

class UVSphere
{
    readonly int resolutionU, resolutionV;
    readonly float3[] positions;
    readonly float[] textureU;
    readonly int3[] triangles;

    public UVSphere(int resolution)
    {
        resolutionU = 4 * resolution;
        resolutionV = 2 * resolution;
        int count = (resolutionU + 1) * (resolutionV + 1) - 2;
        positions = new float3[count];
        textureU = new float[count];
        triangles = new int3[2 * resolutionU * (resolutionV - 1)];

        // 左端の列は、極を持たない V − 1 個の頂点だけ
        for (int v = 1; v < resolutionV; v++) SetVertex(v - 1, 0f, v);
        for (int u = 1; u <= resolutionU; u++) ExecuteRegular(u);
    }

    void ExecuteRegular(int u)
    {
        int vi = GetFirstVertex(u), ti = GetFirstTriangle(u);
        // TODO: 極の U を、一つ左の列とこの列の真ん中にする
        float poleU = 0f;
        SetVertex(vi, poleU, 0);
        SetVertex(vi + resolutionV, poleU, resolutionV);
        for (int v = 1; v < resolutionV; v++)
            SetVertex(vi + v, (float)u / resolutionU, v);

        // 左の列で、同じ高さにある点までの番号の差
        // TODO: 左端の列は短いので、最初の列だけ差を変える
        int shiftLeft = 0;

        vi++; // 南極の一段上
        // TODO: 南極と、左の点、今の点を結ぶ
        ti++;
        for (int v = 2; v < resolutionV; v++)
        {
            vi++;
            int left = vi + shiftLeft;
            triangles[ti++] = new int3(left - 1, left, vi - 1);
            triangles[ti++] = new int3(vi - 1, left, vi);
        }
        vi++; // 北極
        // TODO: 左の一段下の点と、北極、今の列の一段下の点を結ぶ

    }

    int GetFirstVertex(int u) => (resolutionV + 1) * u - 2;

    int GetFirstTriangle(int u) => 2 * (resolutionV - 1) * (u - 1);

    void SetVertex(int index, float u, int v)
    {
        float a = 2f * MathF.PI * u, b = MathF.PI * v / resolutionV;
        positions[index] = new float3(MathF.Sin(a) * MathF.Sin(b),
            -MathF.Cos(b), -MathF.Cos(a) * MathF.Sin(b));
        textureU[index] = u;
    }

    public void ShowColumn(int u)
    {
        Console.WriteLine($"列 {u}");
        int first = GetFirstTriangle(u), count = 2 * (resolutionV - 1);
        foreach (int3 t in triangles.Skip(first).Take(count))
            Console.WriteLine($"{t.x} {t.y} {t.z}");
        float poleU = textureU[GetFirstVertex(u)];
        Console.WriteLine(FormattableString.Invariant($"極の U {poleU:F4}"));
    }

    public void ShowTotal()
    {
        int outside = triangles.Count(triangle => IsOutside(triangle));
        Console.WriteLine($"全部で {triangles.Length} 枚");
        Console.WriteLine($"外を向く {outside} 枚");
    }

    // 外から見て時計回りで、面積もある三角形かを調べる
    bool IsOutside(int3 triangle)
    {
        float3 a = positions[triangle.x];
        float3 b = positions[triangle.y] - a, c = positions[triangle.z] - a;
        float turn = a.x * (b.y * c.z - b.z * c.y)
            + a.y * (b.z * c.x - b.x * c.z) + a.z * (b.x * c.y - b.y * c.x);
        return turn > 0.001f;
    }
}

// Unity の型の代わりに、ここだけの小さな型を用意しています。
struct float3
{
    public float x, y, z;

    public float3(float x, float y, float z)
    {
        this.x = x;
        this.y = y;
        this.z = z;
    }

    public static float3 operator -(float3 a, float3 b) =>
        new float3(a.x - b.x, a.y - b.y, a.z - b.z);
}

struct int3
{
    public int x, y, z;

    public int3(int x, int y, int z)
    {
        this.x = x;
        this.y = y;
        this.z = z;
    }
}
