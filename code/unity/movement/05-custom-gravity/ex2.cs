// 位置、重力の強さ(負なら中心へ引く)、カメラの前向きの順です。
Walk("惑星の真上", new Vector3(0f, 5.5f, 0f), -9.81f,
    new Vector3(0f, -0.6f, 0.8f));
Walk("惑星の斜め下", new Vector3(3f, -4f, 0f), -9.81f,
    new Vector3(1f, 0f, 0f));
Walk("球の部屋の内側", new Vector3(0f, 0f, -5f), 9.81f,
    new Vector3(0.6f, 0f, 0.8f));

static Vector3 GetGravity(
    Vector3 position, float gravityY, out Vector3 upAxis)
{
    // 原点から外へ向かう、長さ 1 の矢印
    Vector3 up = position.normalized;
    // 外へ押す重力なら、足元は外側になる
    upAxis = gravityY < 0f ? up : -up;
    return up * gravityY;
}

static Vector3 ProjectDirectionOnPlane(Vector3 direction, Vector3 normal)
{
    return (direction - normal * Vector3.Dot(direction, normal)).normalized;
}

static void Walk(
    string name, Vector3 position, float gravityY, Vector3 cameraForward)
{
    Vector3 gravity = GetGravity(position, gravityY, out Vector3 upAxis);
    Console.WriteLine(name);
    Show("上", upAxis);
    Show("重力", gravity);
    Show("前", ProjectDirectionOnPlane(cameraForward, upAxis));
}

static void Show(string name, Vector3 v)
{
    // 0 の前に - が付かないように、0 を足してから表示する
    Console.WriteLine(FormattableString.Invariant(
        $"{name} ({v.x + 0f:F2}, {v.y + 0f:F2}, {v.z + 0f:F2})"));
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

    public static Vector3 operator -(Vector3 a, Vector3 b) =>
        new Vector3(a.x - b.x, a.y - b.y, a.z - b.z);

    public static Vector3 operator -(Vector3 v) =>
        new Vector3(-v.x, -v.y, -v.z);

    public static Vector3 operator *(Vector3 v, float s) =>
        new Vector3(v.x * s, v.y * s, v.z * s);

    public static Vector3 operator /(Vector3 v, float s) =>
        new Vector3(v.x / s, v.y / s, v.z / s);

    public static float Dot(Vector3 a, Vector3 b) =>
        a.x * b.x + a.y * b.y + a.z * b.z;

    public float magnitude => MathF.Sqrt(x * x + y * y + z * z);

    // 長さ 0 の矢印は、Unity と同じように 0 のまま返す
    public Vector3 normalized =>
        magnitude > 0f ? this / magnitude : this;
}
