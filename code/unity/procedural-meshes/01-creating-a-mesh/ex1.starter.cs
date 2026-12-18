// 本文と同じ順番。0 が左下、1 が右下、2 が左上、3 が右上
float2[] pointsA =
{
    new float2(0f, 0f), new float2(1f, 0f),
    new float2(0f, 1f), new float2(1f, 1f),
};
// TODO: 二枚目の三つの番号を足して、四角を完成させる
int[] trianglesA = { 0, 2, 1 };
Show("四角 A", pointsA, trianglesA);

// 番号の付け方だけを変えた四角。0 が左下、1 が左上、2 が右上、3 が右下
float2[] pointsB =
{
    new float2(0f, 0f), new float2(0f, 1f),
    new float2(1f, 1f), new float2(1f, 0f),
};
// TODO: 表を向く三角形を二枚、六つの番号で作る
int[] trianglesB = { };
Show("四角 B", pointsB, trianglesB);

static void Show(string name, float2[] points, int[] triangles)
{
    // 四角の左・右・上・下の端に近い点を、何枚の表が覆うか数える
    float2[] spots =
    {
        new float2(0.1f, 0.5f), new float2(0.9f, 0.5f),
        new float2(0.5f, 0.9f), new float2(0.5f, 0.1f),
    };
    int[] covered = new int[spots.Length];

    Console.WriteLine($"[{name}]");
    Console.WriteLine($"番号 {triangles.Length} 個");
    for (int i = 0; i + 2 < triangles.Length; i += 3)
    {
        float2 a = points[triangles[i]];
        float2 b = points[triangles[i + 1]];
        float2 c = points[triangles[i + 2]];
        bool front = Turn(a, b, c) < 0f;
        Console.WriteLine($"{i / 3 + 1} 枚目: {(front ? "表" : "表ではない")}");
        for (int s = 0; s < spots.Length; s++)
            if (front && Turn(a, b, spots[s]) < 0f
                && Turn(b, c, spots[s]) < 0f && Turn(c, a, spots[s]) < 0f)
                covered[s]++;
    }
    Console.WriteLine($"左 {covered[0]}・右 {covered[1]}"
        + $"・上 {covered[2]}・下 {covered[3]}");
}

// a から b へ進むとき、p が右にあれば負になる
static float Turn(float2 a, float2 b, float2 p) =>
    (b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x);

// Unity の型の代わりに、ここだけの小さな型を用意しています。
struct float2
{
    public float x, y;

    public float2(float x, float y)
    {
        this.x = x;
        this.y = y;
    }
}
