// どちらも世界では半径 1 の球です。0 番の頂点を内側へ 0.2 だけ押しました。
MeshDeformer normal = new MeshDeformer(1f, 1f);
MeshDeformer doubled = new MeshDeformer(0.5f, 2f);

foreach (float deltaTime in new[] { 0.1f, 0.1f, 0.1f, 0.3f, 0.1f })
{
    normal.Step(deltaTime);
    doubled.Step(deltaTime);
    Console.WriteLine(FormattableString.Invariant($"[{deltaTime:F1} 秒]"));
    Console.WriteLine($"1 倍 {normal.Describe()}");
    Console.WriteLine($"2 倍 {doubled.Describe()}");
}

class MeshDeformer
{
    const float springForce = 20f;
    const float damping = 5f;
    readonly float uniformScale;
    readonly Vector3[] originalVertices;
    readonly Vector3[] displacedVertices;
    readonly Vector3[] vertexVelocities;

    public MeshDeformer(float localRadius, float uniformScale)
    {
        this.uniformScale = uniformScale;
        originalVertices = new[]
        {
            new Vector3(localRadius, 0f, 0f), new Vector3(0f, localRadius, 0f),
        };
        displacedVertices = originalVertices.ToArray();
        displacedVertices[0] -= new Vector3(0.2f / uniformScale, 0f, 0f);
        vertexVelocities = new Vector3[originalVertices.Length];
    }

    public void Step(float deltaTime)
    {
        for (int i = 0; i < displacedVertices.Length; i++)
        {
            Vector3 velocity = vertexVelocities[i];
            // ローカルの差に倍率を掛け、世界での長さにする
            Vector3 displacement =
                (displacedVertices[i] - originalVertices[i]) * uniformScale;
            velocity -= displacement * springForce * deltaTime;
            velocity *= Math.Clamp(1f - damping * deltaTime, 0f, 1f);
            vertexVelocities[i] = velocity;
            displacedVertices[i] += velocity * (deltaTime / uniformScale);
        }
    }

    // 世界での、X 方向のずれと速度
    public string Describe()
    {
        float offset = (displacedVertices[0].x - originalVertices[0].x)
            * uniformScale;
        return $"{Format(offset)} {Format(vertexVelocities[0].x)}";
    }

    // 0 に負の符号が付いても、同じ 0 として表示する
    static string Format(float value) => FormattableString.Invariant(
        $"{(MathF.Abs(value) < 0.0001f ? 0f : value):F3}");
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

    public static Vector3 operator -(Vector3 a, Vector3 b) =>
        new Vector3(a.x - b.x, a.y - b.y, a.z - b.z);

    public static Vector3 operator *(Vector3 a, float s) =>
        new Vector3(a.x * s, a.y * s, a.z * s);
}
