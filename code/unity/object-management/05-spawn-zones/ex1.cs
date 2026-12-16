Vector3[] points =
{
    new Vector3(0f, 0f, 0f),
    new Vector3(0.5f, -0.5f, 0.25f),
    new Vector3(0f, 0.5f, -0.75f),
};

Show("広くて平たいゾーン",
    new Vector3(1f, 2f, 3f), new Vector3(10f, 2f, 5f));
Show("奥へ長いゾーン",
    new Vector3(-2f, 0f, 1f), new Vector3(4f, 0.5f, 8f));

void Show(string title, Vector3 position, Vector3 scale)
{
    Console.WriteLine(title);
    foreach (Vector3 point in points)
    {
        Vector3 p = TransformPoint(point, position, scale);
        Console.WriteLine($"({Format(p.x)}, {Format(p.y)}, {Format(p.z)})");
    }
}

static Vector3 TransformPoint(Vector3 point, Vector3 position, Vector3 scale)
{
    // ゾーンの中心は 0 なので、広げてから動かすと中心がずれない
    return new Vector3(
        point.x * scale.x + position.x,
        point.y * scale.y + position.y,
        point.z * scale.z + position.z);
}

static string Format(float value) =>
    FormattableString.Invariant($"{NormalizeZero(value):F2}");

// 0 に負の符号が付いても、同じ 0 として表示する
static float NormalizeZero(float value) => value == 0f ? 0f : value;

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
