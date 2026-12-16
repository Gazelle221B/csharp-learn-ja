Vector3 tower = new Vector3(1f, 0f, -1f);

// 番号、射程、敵の倍率、敵の狙い点
Check(1, 1.5f, 1f, new Vector3(1.625f, 0.25f, 0.5f));
Check(2, 1.5f, 0.5f, new Vector3(1.625f, 0.125f, 0.5f));
Check(3, 2.5f, 1f, new Vector3(-1f, 0.25f, -2.5f));
Check(4, 2.5f, 2f, new Vector3(3.5f, 0.5f, -2f));
Check(5, 2.5f, 2f, new Vector3(-1.5f, 0.5f, 0.25f));

void Check(int number, float targetingRange, float scale, Vector3 target)
{
    float x = tower.x - target.x;
    float z = tower.z - target.z;
    // 敵の端が触れる距離まで、境界を外へ広げる
    float radius = targetingRange + 0.125f * scale;
    bool inRange = x * x + z * z <= radius * radius;
    string result = inRange ? "追う" : "手放す";
    Console.WriteLine(FormattableString.Invariant(
        $"{number} 境界 {radius:F4} {result}"));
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
