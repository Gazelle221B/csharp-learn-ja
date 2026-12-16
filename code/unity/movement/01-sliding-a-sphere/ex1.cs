// 描き直しの間隔が違う 2 台で、同じ 2 秒だけ球を動かします。
const float maxSpeed = 10f;
Move("0.25 秒ごとに 8 回", 0.25f, 8);
Move("0.125 秒ごとに 16 回", 0.125f, 16);

static void Move(string name, float deltaTime, int count)
{
    // 右へ半分、手前へ 4 分の 1 だけ倒したスティック
    Vector2 playerInput = new Vector2(0.5f, -0.25f);
    Vector3 localPosition = new Vector3(0f, 0f, 0f);
    for (int i = 0; i < count; i++)
    {
        // 床の上を動くので、入力の前後は Z に入れる
        Vector3 desiredVelocity =
            new Vector3(playerInput.x, 0f, playerInput.y) * maxSpeed;
        localPosition += desiredVelocity * deltaTime;
    }

    Console.WriteLine(name);
    Console.WriteLine(FormattableString.Invariant(
        $"({localPosition.x:F2}, {localPosition.y:F2}, {localPosition.z:F2})"));
}

// Unity の型の代わりに、ここだけの小さな型を用意しています。
struct Vector2
{
    public float x, y;

    public Vector2(float x, float y)
    {
        this.x = x;
        this.y = y;
    }
}

struct Vector3
{
    public float x, y, z;

    public Vector3(float x, float y, float z)
    {
        this.x = x;
        this.y = y;
        this.z = z;
    }

    public static Vector3 operator +(Vector3 a, Vector3 b) =>
        new Vector3(a.x + b.x, a.y + b.y, a.z + b.z);

    public static Vector3 operator *(Vector3 v, float s) =>
        new Vector3(v.x * s, v.y * s, v.z * s);
}
