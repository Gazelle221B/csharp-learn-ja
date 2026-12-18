// 命中点 (0, 0, -1) から、法線の向きへ 0.2 だけ外にずらした作用点
Vector3 point = new Vector3(0f, 0f, -1.2f);

Show("押した所", new Vector3(0f, 0f, -1f));
Show("少し横", new Vector3(0.8f, 0f, -0.6f));
Show("反対側", new Vector3(0f, 0f, 1f));
Show("作用点と同じ所", point);

static Vector3 AddDeformingForce(Vector3 velocity, Vector3 vertex,
    Vector3 point, float force, float deltaTime)
{
    Vector3 pointToVertex = vertex - point;
    float attenuatedForce = force / (1f + pointToVertex.sqrMagnitude);
    return velocity
        + pointToVertex.normalized * (attenuatedForce * deltaTime);
}

void Show(string name, Vector3 vertex)
{
    Vector3 velocity = new Vector3(0f, 0f, 0f);
    Console.WriteLine(name);
    for (int frame = 1; frame <= 2; frame++)
    {
        velocity = AddDeformingForce(velocity, vertex, point, 10f, 0.1f);
        Console.WriteLine($"{frame} 回目 {Format(velocity)}");
    }
}

static string Format(Vector3 v) =>
    FormattableString.Invariant($"{v.x:F2} {v.y:F2} {v.z:F2}");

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

    public static Vector3 operator -(Vector3 a, Vector3 b) =>
        new Vector3(a.x - b.x, a.y - b.y, a.z - b.z);

    public static Vector3 operator *(Vector3 a, float s) =>
        new Vector3(a.x * s, a.y * s, a.z * s);

    public float sqrMagnitude => x * x + y * y + z * z;

    // Unity と同じく、長さ 0 のときは 0 のまま返す
    public Vector3 normalized
    {
        get
        {
            float length = MathF.Sqrt(x * x + y * y + z * z);
            return length > 0f
                ? new Vector3(x / length, y / length, z / length)
                : this;
        }
    }
}
