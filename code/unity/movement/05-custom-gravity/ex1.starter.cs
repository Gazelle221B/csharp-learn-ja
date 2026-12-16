// 重力の矢印と、触れている面の法線の順に渡します。
Vector3 floorNormal = new Vector3(0f, 1f, 0f);
Vector3 ceilingNormal = new Vector3(0f, -1f, 0f);
Vector3 wallNormal = new Vector3(-1f, 0f, 0f);
Vector3 slopeNormal = new Vector3(0f, 0.8f, -0.6f);
ShowUp("下へ引く重力と床", new Vector3(0f, -9.81f, 0f), floorNormal);
ShowUp("下へ引く重力と天井", new Vector3(0f, -9.81f, 0f), ceilingNormal);
ShowUp("右へ引く重力と床", new Vector3(9.81f, 0f, 0f), floorNormal);
ShowUp("右へ引く重力と右の壁", new Vector3(9.81f, 0f, 0f), wallNormal);
ShowUp("斜めの重力と床", new Vector3(-6f, -8f, 0f), floorNormal);
ShowUp("斜め奥への重力と坂", new Vector3(0f, -8f, 6f), slopeNormal);

static void ShowUp(string name, Vector3 gravity, Vector3 normal)
{
    // TODO: 重力と反対を向く、長さ 1 の矢印を求める
    Vector3 upAxis = new Vector3(0f, 1f, 0f);
    // TODO: 面の法線が、どれだけその場所の上を向いているかを求める
    float upDot = 0f;
    Console.WriteLine(name);
    Show("上", upAxis);
    Console.WriteLine(FormattableString.Invariant($"内積 {upDot + 0f:F1}"));
}

static void Show(string name, Vector3 v)
{
    // 0 の前に - が付かないように、0 を足してから表示する
    Console.WriteLine(FormattableString.Invariant(
        $"{name} ({v.x + 0f:F1}, {v.y + 0f:F1}, {v.z + 0f:F1})"));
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

    public static Vector3 operator -(Vector3 v) =>
        new Vector3(-v.x, -v.y, -v.z);

    public static Vector3 operator /(Vector3 v, float s) =>
        new Vector3(v.x / s, v.y / s, v.z / s);

    public static float Dot(Vector3 a, Vector3 b) =>
        a.x * b.x + a.y * b.y + a.z * b.z;

    public float magnitude => MathF.Sqrt(x * x + y * y + z * z);

    // 長さ 0 の矢印は、Unity と同じように 0 のまま返す
    public Vector3 normalized =>
        magnitude > 0f ? this / magnitude : this;
}
