// 交点の組。偶数番が奥、その次の奇数番が手前の頂点
Vector3[] vertices =
[
    new Vector3(0f, 0f, 0.5f), new Vector3(0f, 0f, 0f),
    new Vector3(0f, 1f, 0.5f), new Vector3(0f, 1f, 0f),
    new Vector3(2f, 1f, 0.5f), new Vector3(2f, 1f, 0f),
    new Vector3(2f, 0f, 0.5f), new Vector3(2f, 0f, 0f),
];
List<int> triangles = [];

// 塗られた四角のまわりを、塗りを右に見ながら一周する
Show("左の壁", 0, 2);
Show("上の壁", 2, 4);
Show("右の壁", 4, 6);
Show("下の壁", 6, 0);
Console.WriteLine($"番号は全部で {triangles.Count} 個");

void AddSection(int a, int b)
{
    triangles.AddRange([a, b, b + 1]);
    triangles.AddRange([a, b + 1, a + 1]);
}

void Show(string title, int a, int b)
{
    int start = triangles.Count;
    AddSection(a, b);
    Console.WriteLine($"[{title}]");
    for (int i = start; i + 2 < triangles.Count; i += 3)
    {
        int p = triangles[i], q = triangles[i + 1], r = triangles[i + 2];
        Console.WriteLine($"{p} {q} {r}: "
            + GetFacing(vertices[p], vertices[q], vertices[r]));
    }
}

// 時計回りに見える側を調べる
static string GetFacing(Vector3 p, Vector3 q, Vector3 r)
{
    float x = (q.y - p.y) * (r.z - p.z) - (q.z - p.z) * (r.y - p.y);
    float y = (q.z - p.z) * (r.x - p.x) - (q.x - p.x) * (r.z - p.z);
    if (x < 0f) return "左向き";
    if (x > 0f) return "右向き";
    if (y < 0f) return "下向き";
    return y > 0f ? "上向き" : "つぶれている";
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
