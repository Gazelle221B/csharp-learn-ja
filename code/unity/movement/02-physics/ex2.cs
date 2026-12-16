const float gravityY = -9.81f;

Vector3 floor = new Vector3(0f, 1f, 0f);
Vector3 slope = new Vector3(-0.6f, 0.8f, 0f);
Vector3 forwardSlope = new Vector3(0f, 0.8f, -0.6f);
// 球の速度、地面の法線、跳びたい高さの順に渡します。
Show("床で止まっている", Jump(new Vector3(0f, 0f, 0f), floor, 2f));
Show("床で右へ進み、上昇中", Jump(new Vector3(3f, 4f, 0f), floor, 2f));
Show("床で落下中", Jump(new Vector3(0f, -3f, 0f), floor, 2f));
Show("床で速く上昇中", Jump(new Vector3(0f, 8f, 0f), floor, 2f));
Show("坂で上昇中", Jump(new Vector3(0f, 2f, 0f), slope, 2f));
Show("坂で右上へ上昇中", Jump(new Vector3(3f, 4f, 0f), slope, 2f));
Show("坂へ近づきつつ上昇中", Jump(new Vector3(10f, 7f, 0f), slope, 2f));
Show("坂から離れながら落下中", Jump(new Vector3(-3f, -1f, 0f), slope, 2f));
Show("奥へ上る坂で上昇中",
    Jump(new Vector3(0f, 2f, -1f), forwardSlope, 2f));
Show("高さ 1 で床から跳ぶ", Jump(new Vector3(0f, 0f, 0f), floor, 1f));

static Vector3 Jump(
    Vector3 velocity, Vector3 contactNormal, float jumpHeight)
{
    float jumpSpeed = MathF.Sqrt(-2f * gravityY * jumpHeight);
    float alignedSpeed = Vector3.Dot(velocity, contactNormal);
    // 地面へ近づくときは差し引かない。引くと、初速が増えすぎてしまう
    if (alignedSpeed > 0f)
    {
        jumpSpeed = MathF.Max(jumpSpeed - alignedSpeed, 0f);
    }

    velocity += contactNormal * jumpSpeed;
    return velocity;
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

    public static Vector3 operator +(Vector3 a, Vector3 b) =>
        new Vector3(a.x + b.x, a.y + b.y, a.z + b.z);

    public static Vector3 operator *(Vector3 v, float s) =>
        new Vector3(v.x * s, v.y * s, v.z * s);

    public static float Dot(Vector3 a, Vector3 b) =>
        a.x * b.x + a.y * b.y + a.z * b.z;
}
