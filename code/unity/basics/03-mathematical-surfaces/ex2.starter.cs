// u と v を 3 組だけ選んで、球の表面の位置を調べます。
Show(0.1f, 0.3f);
Show(-0.7f, -0.6f);
Show(0.25f, 0f);

static Vector3 Sphere(float u, float v, float r)
{
    Vector3 p = new Vector3(0f, 0f, 0f);
    // TODO: p.x、p.y、p.z に、半径 r の球の表面の位置を入れる

    return p;
}

static void Show(float u, float v)
{
    Vector3 p = Sphere(u, v, 0.9f);
    Console.WriteLine(FormattableString.Invariant($"u {u:F2}、v {v:F2}"));
    Console.WriteLine(FormattableString.Invariant(
        $"({p.x:F2}, {p.y:F2}, {p.z:F2})"));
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
