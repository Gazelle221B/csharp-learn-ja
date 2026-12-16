// 番号、発射の速さ、砲口の位置、狙った床の位置
Show(1, 5.5f, new Vector3(-1f, 1f, 2f), new Vector3(0.8f, 0f, -0.4f));
Show(2, 6f, new Vector3(0.5f, 1.5f, -1f), new Vector3(-0.5f, 0f, 1.5f));
Show(3, 4f, new Vector3(0f, 1f, 0f), new Vector3(3f, 0f, 4f));
Show(4, 5f, new Vector3(1f, 1f, -2f), new Vector3(1f, 0f, -2f));
// 水平距離が、ちょうど 0.00001
Show(5, 5f, new Vector3(0f, 1f, 0f), new Vector3(0.00001f, 0f, 0f));
// X の差は 0、Z の差は 2
Show(6, 5.5f, new Vector3(0f, 1f, -1f), new Vector3(0f, 0f, 1f));
// r がちょうど 0 になる、ぎりぎりの狙い
Show(7, 2.04f, new Vector3(0f, 0.6363302f, 0f),
    new Vector3(0.84844023f, 0f, 0f));
// 速さが 0 より小さい
Show(8, -5.5f, new Vector3(-1f, 1f, 2f), new Vector3(0.8f, 0f, -0.4f));
// 水平距離が 0.00002。とても近いが、断る距離よりは遠い
Show(9, 0.1f, new Vector3(0f, 0.1f, 0f), new Vector3(0.00002f, 0f, 0f));

static bool TryGetLaunch(Vector3 launch, Vector3 target, float speed,
    out Vector3 velocity, out float flightTime)
{
    float gravity = 9.81f;
    velocity = new Vector3(0f, 0f, 0f);
    flightTime = 0f;
    // 上から見た床の上で、狙いまでの差と距離を求める
    float dx = target.x - launch.x;
    float dz = target.z - launch.z;
    float x = MathF.Sqrt(dx * dx + dz * dz);
    float y = target.y - launch.y;

    float s2 = speed * speed;
    float r = s2 * s2 - gravity * (gravity * x * x + 2f * y * s2);
    if (speed <= 0f || x <= 0.00001f || r < 0f) return false;

    // 平方根を足す方が、高く上がる角度になる
    float tangent = (s2 + MathF.Sqrt(r)) / (gravity * x);
    float horizontal = speed * MathF.Cos(MathF.Atan(tangent));
    velocity = new Vector3(
        horizontal * dx / x, horizontal * tangent, horizontal * dz / x);
    flightTime = x / horizontal;
    return true;
}

// 0 に負の符号が付いても、同じ 0 として表示する
static float NormalizeZero(float value) => value == 0f ? 0f : value;

static void Show(int number, float speed, Vector3 launch, Vector3 target)
{
    if (!TryGetLaunch(launch, target, speed, out Vector3 v, out float time))
    {
        Console.WriteLine($"{number} 届かない");
        return;
    }
    time = NormalizeZero(time);
    v = new Vector3(
        NormalizeZero(v.x), NormalizeZero(v.y), NormalizeZero(v.z));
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
