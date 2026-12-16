const float ballRadius = 0.5f;
const float deltaTime = 0.25f;

Vector3 up = new Vector3(0f, 1f, 0f);
Vector3 wall = new Vector3(0f, 0f, -1f);
Vector3 slope = new Vector3(0.6f, 0.8f, 0f);
Vector3 still = new Vector3(0f, 0f, 0f);
Vector3 platform = new Vector3(2f, 0f, 0f);

// 球の速度、床の速度、面の法線、回転の倍率の順です。
ShowRoll("床を斜めに進む", new Vector3(3f, 0f, 4f), still, up, 1f);
ShowRoll("動く床で止まる", new Vector3(2f, 0f, 0f), platform, up, 1f);
ShowRoll("動く床で右へ跳ぶ", new Vector3(5f, 6f, 0f), platform, up, 0.5f);
ShowRoll("上がる床で右へ進む", new Vector3(3f, 2f, 0f),
    new Vector3(0f, 2f, 0f), up, 1f);
ShowRoll("真上へ跳ぶ", new Vector3(0f, 4f, 0f), still, up, 0.5f);
ShowRoll("壁を押しながら登る", new Vector3(0f, 2f, 1f), still, wall, 1f);
ShowRoll("傾いた面で右へ進む", new Vector3(4f, 0f, 0f), still, slope, 1f);
ShowRoll("わずかに横へ跳ぶ", new Vector3(0.006f, 4f, 0f), still, up, 0.5f);
ShowRoll("境目より短い距離", new Vector3(0.002f, 0f, 0f), still, up, 1f);
ShowRoll("ちょうど境目の距離", new Vector3(0.004f, 0f, 0f), still, up, 1f);

static void ShowRoll(string name, Vector3 velocity,
    Vector3 lastConnectionVelocity, Vector3 rotationPlaneNormal,
    float rotationFactor)
{
    Vector3 rotationAxis = new Vector3(0f, 0f, 0f);
    float angle = 0f;
    // 床に運ばれた分と、面から離れる分では転がらない
    Vector3 movement = (velocity - lastConnectionVelocity) * deltaTime;
    movement -= rotationPlaneNormal *
        Vector3.Dot(movement, rotationPlaneNormal);
    float distance = movement.magnitude;
    if (distance >= 0.001f)
    {
        angle = distance * rotationFactor * (180f / MathF.PI) / ballRadius;
        rotationAxis = Vector3.Cross(rotationPlaneNormal, movement / distance);
    }

    Console.WriteLine(name);
    // 0 の前に - が付かないように、0 を足してから表示する
    Vector3 axis = rotationAxis;
    Console.WriteLine(FormattableString.Invariant(
        $"軸 ({axis.x + 0f:F1}, {axis.y + 0f:F1}, {axis.z + 0f:F1})"));
    Console.WriteLine(FormattableString.Invariant($"角度 {angle:F2} 度"));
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

    public static Vector3 Cross(Vector3 a, Vector3 b) => new Vector3(
        a.y * b.z - a.z * b.y,
        a.z * b.x - a.x * b.z,
        a.x * b.y - a.y * b.x);

    public float magnitude => MathF.Sqrt(x * x + y * y + z * z);
}
