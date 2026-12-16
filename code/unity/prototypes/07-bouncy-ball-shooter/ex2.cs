// Ball に渡すのは、位置の X と Y、速度の X と Y、半径、重さです。
// 1 大球と小球が斜めに重なる
Show(1, Ball(0.2f, -0.5f, 1f, 2f, 1f, 1f),
    Ball(0.8f, 0.3f, -3f, 0.5f, 0.5f, 0.25f));
// 2 右下の端と、左上の端で重なる
Show(2, Ball(4.9f, -2.8f, 0.5f, 1f, 0.5f, 0.25f),
    Ball(-4.7f, 2.9f, 2f, -1f, 1f, 1f));
// 3 距離 1.3。半径の合計 1.5 より少し近い
Show(3, Ball(-1.2f, 0f, 1f, 0.5f, 1f, 1f),
    Ball(0f, 0.5f, -1f, 1.5f, 0.5f, 0.25f));
// 4 横に距離 2。重なっていない
Show(4, Ball(1f, 1f, 3f, 1f, 1f, 1f),
    Ball(-1f, 1f, 1.5f, -2f, 0.5f, 0.25f));
// 5 中心がぴったり同じ
Show(5, Ball(2f, 1f, 1f, 1.5f, 0.5f, 0.25f),
    Ball(2f, 1f, -1f, 2f, 0.5f, 0.25f));
// 6 同じ重さの小球が、横に並んで重なる
Show(6, Ball(0f, 1f, 1f, 0.5f, 0.5f, 0.25f),
    Ball(0.6f, 1f, -1f, 1.5f, 0.5f, 0.25f));
// 7 斜めに少し離れている。横の差も縦の差も 0.8
Show(7, Ball(1f, 0f, 2f, 1f, 0.5f, 0.25f),
    Ball(1.8f, 0.8f, -2f, -1f, 0.5f, 0.25f));
// 8 中心の距離が 0.005 しかない
Show(8, Ball(0f, 0f, 1f, 2f, 1f, 1f),
    Ball(0.003f, 0.004f, -1f, 1f, 0.5f, 0.25f));
// 9 止まっている小球が、縦に並んで重なる
Show(9, Ball(0f, 0f, 0f, 0f, 0.5f, 0.25f),
    Ball(0f, 0.6f, 0f, 0f, 0.5f, 0.25f));
// 10 は 6 と同じ球を、2 倍の長さの刻みで進める
Show(10, Ball(0f, 1f, 1f, 0.5f, 0.5f, 0.25f),
    Ball(0.6f, 1f, -1f, 1.5f, 0.5f, 0.25f), 0.008f);
// 11 は 8 の球 b を左右反対に置き、5 倍の長さの刻みで進める
Show(11, Ball(0f, 0f, 1f, 2f, 1f, 1f),
    Ball(-0.003f, 0.004f, -1f, 1f, 0.5f, 0.25f), 0.02f);

static void Bounce(ref BallState a, ref BallState b, float deltaTime)
{
    float strength = 100f;
    // 端の向こうにいる球も、近い側の差で調べる
    float2 p = Wrap(b.Position - a.Position);
    // 中心が同じでも 0 で割らないように、二乗に下限を付ける
    float distance = MathF.Sqrt(MathF.Max(LengthSquared(p), 0.0001f));
    float overlap = a.Radius + b.Radius - distance;
    if (overlap <= 0f) return;

    float2 direction = p * (1f / distance);
    float push = overlap * strength * deltaTime * 2f / (a.Mass + b.Mass);
    // 相手が重いほど、自分の速度が大きく変わる
    a.Velocity -= direction * (push * b.Mass);
    b.Velocity += direction * (push * a.Mass);
}

static float2 Wrap(float2 p)
{
    float2 extents = new float2(5f, 3f);
    if (p.x > extents.x) p.x -= 2f * extents.x;
    else if (p.x < -extents.x) p.x += 2f * extents.x;
    if (p.y > extents.y) p.y -= 2f * extents.y;
    else if (p.y < -extents.y) p.y += 2f * extents.y;
    return p;
}

static float LengthSquared(float2 v) => v.x * v.x + v.y * v.y;

static BallState Ball(
    float x, float y, float speedX, float speedY, float radius, float mass) =>
    new BallState
    {
        Position = new float2(x, y),
        Velocity = new float2(speedX, speedY),
        Radius = radius,
        Mass = mass,
    };

// 0 に負の符号が付いても、同じ 0 として表示する
static float NormalizeZero(float value) => value == 0f ? 0f : value;

static float2 NormalizeZeros(float2 v) =>
    new float2(NormalizeZero(v.x), NormalizeZero(v.y));

static void Show(
    int number, BallState a, BallState b, float deltaTime = 0.004f)
{
    Bounce(ref a, ref b, deltaTime);
    a.Velocity = NormalizeZeros(a.Velocity);
    b.Velocity = NormalizeZeros(b.Velocity);
    Console.WriteLine(FormattableString.Invariant(
        $"{number} a ({a.Velocity.x:F2}, {a.Velocity.y:F2})"));
    Console.WriteLine(FormattableString.Invariant(
        $"  b ({b.Velocity.x:F2}, {b.Velocity.y:F2})"));
}

struct BallState
{
    public float2 Position, Velocity;
    public float Radius, Mass;
}

// Unity の型の代わりに、ここだけの小さな型を用意しています。
// 足し算と引き算、数との掛け算、割り算ができます。
struct float2
{
    public float x, y;

    public float2(float x, float y)
    {
        this.x = x;
        this.y = y;
    }

    public static float2 operator +(float2 a, float2 b) =>
        new float2(a.x + b.x, a.y + b.y);

    public static float2 operator -(float2 a, float2 b) =>
        new float2(a.x - b.x, a.y - b.y);

    public static float2 operator *(float2 v, float s) =>
        new float2(v.x * s, v.y * s);

    public static float2 operator *(float s, float2 v) => v * s;

    public static float2 operator /(float2 v, float s) =>
        new float2(v.x / s, v.y / s);
}
