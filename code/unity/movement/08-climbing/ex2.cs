const float maxClimbSpeed = 2f;
const float maxClimbAcceleration = 20f;
const float fixedDeltaTime = 0.02f;

// 壁から外へ向かう法線と、入力(右、前)の順に渡します。
ShowClimb("正面の壁を右上へ",
    new Vector3(0f, 0f, -1f), new Vector2(0.6f, 0.8f));
ShowClimb("正面の壁をゆっくり登る",
    new Vector3(0f, 0f, -1f), new Vector2(0.3f, 0.4f));
ShowClimb("正面の壁を左下へ",
    new Vector3(0f, 0f, -1f), new Vector2(-0.6f, -0.8f));
ShowClimb("左の壁を右上へ",
    new Vector3(1f, 0f, 0f), new Vector2(0.6f, 0.8f));
ShowClimb("張り出した壁を右へ",
    new Vector3(0f, -0.6f, -0.8f), new Vector2(1f, 0f));
ShowClimb("張り出した壁を上へ",
    new Vector3(0f, -0.6f, -0.8f), new Vector2(0f, 1f));

static Vector3 GetClimbVelocity(Vector3 contactNormal, Vector2 moveInput)
{
    Vector3 upAxis = new Vector3(0f, 1f, 0f);
    Vector3 xAxis = Vector3.Cross(contactNormal, upAxis);
    Vector3 zAxis = upAxis;
    // 壁へ食い込む分を取り除き、長さを 1 にそろえる
    xAxis = Vector3.ProjectOnPlane(xAxis, contactNormal).normalized;
    zAxis = Vector3.ProjectOnPlane(zAxis, contactNormal).normalized;
    return xAxis * (moveInput.x * maxClimbSpeed) +
        zAxis * (moveInput.y * maxClimbSpeed);
}

static Vector3 Stick(Vector3 velocity, Vector3 contactNormal)
{
    // 法線は外へ向くので、引くと壁へ向かう
    velocity -= contactNormal *
        (maxClimbAcceleration * 0.9f * fixedDeltaTime);
    return velocity;
}

static void ShowClimb(string name, Vector3 contactNormal, Vector2 moveInput)
{
    Vector3 velocity = GetClimbVelocity(contactNormal, moveInput);
    Console.WriteLine(name);
    Show("登る", velocity);
    Show("吸着", Stick(velocity, contactNormal));
}

static void Show(string name, Vector3 v)
{
    // 0 の前に - が付かないように、0 を足してから表示する
    Console.WriteLine(FormattableString.Invariant(
        $"{name} ({v.x + 0f:F2}, {v.y + 0f:F2}, {v.z + 0f:F2})"));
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

    public static Vector3 operator -(Vector3 a, Vector3 b) =>
        new Vector3(a.x - b.x, a.y - b.y, a.z - b.z);

    public static Vector3 operator *(Vector3 v, float s) =>
        new Vector3(v.x * s, v.y * s, v.z * s);

    public static Vector3 operator /(Vector3 v, float s) =>
        new Vector3(v.x / s, v.y / s, v.z / s);

    public static float Dot(Vector3 a, Vector3 b) =>
        a.x * b.x + a.y * b.y + a.z * b.z;

    public static Vector3 Cross(Vector3 a, Vector3 b) => new Vector3(
        a.y * b.z - a.z * b.y,
        a.z * b.x - a.x * b.z,
        a.x * b.y - a.y * b.x);

    // 矢印から、面を突き抜ける分を引く
    public static Vector3 ProjectOnPlane(Vector3 v, Vector3 normal) =>
        v - normal * Dot(v, normal);

    public float magnitude => MathF.Sqrt(x * x + y * y + z * z);

    // 長さ 0 の矢印は、Unity と同じように 0 のまま返す
    public Vector3 normalized =>
        magnitude > 0f ? this / magnitude : this;
}
