List<GravitySphereSource> sources = new List<GravitySphereSource>
{
    new GravitySphereSource(new Vector3(0f, 0f, 0f)),
    new GravitySphereSource(new Vector3(20f, 0f, 0f)),
};

ShowGravity("(0, 0, 0) の重力", new Vector3(0f, 0f, 0f));
ShowGravity("(0.5, 0, 0) の重力", new Vector3(0.5f, 0f, 0f));
ShowGravity("(2.25, 0, 0) の重力", new Vector3(2.25f, 0f, 0f));
ShowGravity("(0, 6, 0) の重力", new Vector3(0f, 6f, 0f));
ShowGravity("(6, 8, 0) の重力", new Vector3(6f, 8f, 0f));
ShowGravity("(10, 0, 0) の重力", new Vector3(10f, 0f, 0f));
ShowGravity("(11, 0, 0) の重力", new Vector3(11f, 0f, 0f));

Vector3 GetGravity(Vector3 position)
{
    Vector3 gravity = new Vector3(0f, 0f, 0f);
    for (int i = 0; i < sources.Count; i++)
    {
        gravity += sources[i].GetGravity(position);
    }
    return gravity;
}

void ShowGravity(string name, Vector3 position)
{
    Vector3 g = GetGravity(position);
    Console.WriteLine(name);
    // 0 の前に - が付かないように、0 を足してから表示する
    Console.WriteLine(FormattableString.Invariant(
        $"({g.x + 0f:F3}, {g.y + 0f:F3}, {g.z + 0f:F3})"));
}

class GravitySphereSource
{
    const float gravity = 9.81f;
    const float innerFalloffRadius = 1f, innerRadius = 3f;
    const float outerRadius = 8f, outerFalloffRadius = 12f;
    Vector3 center;

    public GravitySphereSource(Vector3 center)
    {
        this.center = center;
    }

    public Vector3 GetGravity(Vector3 position)
    {
        // 中心へ向かう矢印の長さを 1 にそろえ、強さを掛ける
        Vector3 vector = center - position;
        float distance = vector.magnitude;
        // 中心ちょうどでは向きが決まらず、0 で割ることにもなる
        if (distance == 0f) return new Vector3(0f, 0f, 0f);
        return vector * (GetStrength(distance) / distance);
    }

    float GetStrength(float distance)
    {
        if (distance > outerFalloffRadius || distance < innerFalloffRadius)
        {
            return 0f;
        }

        float g = gravity;
        if (distance > outerRadius)
        {
            // 外側の端までの残りを、弱まる幅で割る
            g *= 1f - (distance - outerRadius) /
                (outerFalloffRadius - outerRadius);
        }
        else if (distance < innerRadius)
        {
            g *= 1f - (innerRadius - distance) /
                (innerRadius - innerFalloffRadius);
        }

        return g;
    }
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

    public static Vector3 operator *(Vector3 v, float s) =>
        new Vector3(v.x * s, v.y * s, v.z * s);

    public float magnitude => MathF.Sqrt(x * x + y * y + z * z);
}
