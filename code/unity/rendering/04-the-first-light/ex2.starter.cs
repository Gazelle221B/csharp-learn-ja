Vector3 up = new Vector3(0, 1, 0);
Vector3 left = new Vector3(-0.6f, 0.8f, 0);
Vector3 right = new Vector3(0.6f, 0.8f, 0);
Vector3 front = new Vector3(0, 0.8f, -0.6f);

Show("木 正面で反射", 0, 0.5f, left, right);
Show("木 少し外れる", 0, 0.5f, left, front);
Show("木 ざらざら", 0, 0, left, front);
Show("半分だけ金属", 0.5f, 0.12f, left, front);
Show("金属 正面で反射", 1, 0.9f, left, right);
Show("金属 少し外れる", 1, 0.1f, left, front);
Show("裏から照らす", 0.5f, 0, new Vector3(0.8f, -0.6f, 0), up);
Show("真後ろから", 0, 0, right, new Vector3(-0.6f, -0.8f, 0));

void Show(string name, float metallic, float smoothness, Vector3 light,
    Vector3 view)
{
    BlinnPhong shader = new BlinnPhong(metallic, smoothness);
    Vector3 diffuse = shader.Diffuse(up, light);
    Vector3 specular = shader.Specular(up, light, view);
    Console.WriteLine($"[{name}]");
    Print($"拡散 {diffuse}");
    Print($"鏡面 {specular}");
    Print($"合計 {diffuse + specular}");
}

// 小数点や負の符号が、環境で変わらないように表示する
static void Print(FormattableString text) =>
    Console.WriteLine(FormattableString.Invariant(text));

class BlinnPhong(float metallic, float smoothness)
{
    static readonly Vector3 albedo = new Vector3(0.9f, 0.6f, 0.2f);
    static readonly Vector3 lightColor = new Vector3(1, 0.8f, 0.5f);

    static float NdotL(Vector3 normal, Vector3 light) =>
        Math.Clamp(Vector3.Dot(normal, light), 0, 1);

    // 非金属では 0.96、金属では 0
    float OneMinusReflectivity()
    {
        // TODO: 拡散に回る割合を、金属度から求める
        return 1;
    }

    Vector3 SpecularTint()
    {
        // TODO: 非金属の 0.04 と、金属のアルベドを、金属度で混ぜる
        return albedo;
    }

    public Vector3 Diffuse(Vector3 normal, Vector3 light)
    {
        // TODO: アルベド、拡散の割合、光の色、NdotL を掛ける
        return albedo * OneMinusReflectivity();
    }

    float Highlight(Vector3 normal, Vector3 light, Vector3 view)
    {
        // TODO: ハーフベクトルと法線のそろい具合を、滑らかさに合わせて何乗かする
        return NdotL(normal, light);
    }

    public Vector3 Specular(Vector3 normal, Vector3 light, Vector3 view) =>
        SpecularTint() * lightColor * Highlight(normal, light, view);

    static float Lerp(float a, float b, float t) => a + (b - a) * t;
}

// Unity の型の代わりに、ここだけの小さな型を用意しています。
record struct Vector3(float X, float Y, float Z)
{
    public static Vector3 operator +(Vector3 a, Vector3 b) =>
        new Vector3(a.X + b.X, a.Y + b.Y, a.Z + b.Z);
    public static Vector3 operator *(Vector3 a, Vector3 b) =>
        new Vector3(a.X * b.X, a.Y * b.Y, a.Z * b.Z);
    public static Vector3 operator *(Vector3 a, float scale) =>
        new Vector3(a.X * scale, a.Y * scale, a.Z * scale);

    public static float Dot(Vector3 a, Vector3 b) =>
        a.X * b.X + a.Y * b.Y + a.Z * b.Z;

    // 長さが 0 に近いときは、0 で割らずに (0, 0, 0) を返す
    public Vector3 Normalized()
    {
        float length = MathF.Sqrt(Dot(this, this));
        return length < 0.00001f ? new Vector3(0, 0, 0) : this * (1 / length);
    }

    // 計算の誤差だけの小さな値は、0 として表示する
    static float Zero(float x) => MathF.Abs(x) < 0.00001f ? 0 : x;

    public override string ToString() => FormattableString.Invariant(
        $"{Zero(X):F3},{Zero(Y):F3},{Zero(Z):F3}");
}
