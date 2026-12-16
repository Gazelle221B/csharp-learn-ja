const float maxSnapSpeed = 12f;

ShowCanSnap("離れた直後", 1, 5, 10f);
ShowCanSnap("離れて 2 回目", 2, 5, 10f);
ShowCanSnap("離れて 3 回目", 3, 5, 10f);
ShowCanSnap("ジャンプの 1 回後", 1, 1, 10f);
ShowCanSnap("ジャンプの 2 回後", 1, 2, 10f);
ShowCanSnap("ジャンプの 3 回後", 1, 3, 10f);
ShowCanSnap("ちょうど上限の速さ", 1, 5, 12f);
ShowCanSnap("上限より速い", 1, 5, 13f);

Vector3 floor = new Vector3(0f, 1f, 0f);
Vector3 downhill = new Vector3(0f, 0.8f, 0.6f);
Vector3 sideDownhill = new Vector3(0.6f, 0.8f, 0f);
Show("床から浮く", SnapVelocity(new Vector3(3f, 4f, 0f), floor));
Show("下り坂へ出る", SnapVelocity(new Vector3(0f, 0f, 5f), downhill));
Show("右へ下る坂へ出る",
    SnapVelocity(new Vector3(5f, 0f, 0f), sideDownhill));
Show("下りながら離れる",
    SnapVelocity(new Vector3(0f, -1f, 5f), downhill));
Show("上りながら坂へ向かう",
    SnapVelocity(new Vector3(-5f, 1f, 0f), sideDownhill));
Show("床へ落ちる", SnapVelocity(new Vector3(3f, -4f, 0f), floor));

static bool CanSnap(
    int stepsSinceLastGrounded, int stepsSinceLastJump, float speed)
{
    // 長く空中にいる球と、跳んだ直後の球は、引き戻さない
    if (stepsSinceLastGrounded > 1 || stepsSinceLastJump <= 2) return false;
    return speed <= maxSnapSpeed;
}

static Vector3 SnapVelocity(Vector3 velocity, Vector3 normal)
{
    float speed = velocity.magnitude;
    float leavingSpeed = Vector3.Dot(velocity, normal);
    if (leavingSpeed > 0f)
    {
        // 離れる分を引くと短くなるので、元の速さに戻す
        velocity = (velocity - normal * leavingSpeed).normalized * speed;
    }
    return velocity;
}

static void ShowCanSnap(string name, int grounded, int jump, float speed)
{
    string mark = CanSnap(grounded, jump, speed) ? "○" : "×";
    Console.WriteLine($"{name} {mark}");
}

static void Show(string name, Vector3 v)
{
    Console.WriteLine(name);
    Console.WriteLine(FormattableString.Invariant(
        $"({v.x:F2}, {v.y:F2}, {v.z:F2})"));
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
