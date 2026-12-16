// 番号、発射の速さ、砲口の位置、狙った床の位置
Show(1, 5.5f, new Vector3(-1f, 1f, 2f), new Vector3(0.8f, 0f, -0.4f));
Show(2, 6f, new Vector3(0.5f, 1.5f, -1f), new Vector3(-0.5f, 0f, 1.5f));
Show(3, 4f, new Vector3(0f, 1f, 0f), new Vector3(3f, 0f, 4f));
Show(4, 5f, new Vector3(1f, 1f, -2f), new Vector3(1f, 0f, -2f));

static bool TryGetLaunch(Vector3 launch, Vector3 target, float speed,
    out Vector3 velocity, out float flightTime)
{
    float gravity = 9.81f;
    velocity = new Vector3(0f, 0f, 0f);
    flightTime = 0f;
    // TODO: 届くかを調べ、届くなら速度と飛行時間を求めて true を返す
    return false;
}

static void Show(int number, float speed, Vector3 launch, Vector3 target)
{
    if (!TryGetLaunch(launch, target, speed, out Vector3 v, out float time))
    {
        Console.WriteLine($"{number} 届かない");
        return;
    }
    Console.WriteLine(FormattableString.Invariant(
        $"{number} {time:F3} 秒で届く"));
    Console.WriteLine(FormattableString.Invariant(
        $"  ({v.x:F2}, {v.y:F2}, {v.z:F2})"));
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
