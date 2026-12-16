const float rotationSpeed = 90f;
const float minVerticalAngle = -30f;
const float maxVerticalAngle = 60f;
const float distance = 4f;

// 縦と横の角度、カメラを回す入力の順に渡します。
ShowCamera("右へ", new Vector2(30f, 330f), new Vector2(1f, 0f));
ShowCamera("右で 1 周", new Vector2(30f, 315f), new Vector2(1f, 0f));
ShowCamera("左へ", new Vector2(30f, 15f), new Vector2(-1f, 0f));
ShowCamera("左で 0 度", new Vector2(30f, 45f), new Vector2(-1f, 0f));
ShowCamera("上へ", new Vector2(-10f, 30f), new Vector2(0f, 1f));
ShowCamera("下へ", new Vector2(30f, 30f), new Vector2(0f, -1f));
ShowCamera("右上へ", new Vector2(30f, 30f), new Vector2(0.6f, 0.8f));

static Vector2 Rotate(Vector2 orbitAngles, Vector2 input, float deltaTime)
{
    // 縦の角度は下向きが正なので、上への入力では減らす
    orbitAngles.x -= input.y * rotationSpeed * deltaTime;
    orbitAngles.y += input.x * rotationSpeed * deltaTime;
    orbitAngles.x = Clamp(orbitAngles.x, minVerticalAngle, maxVerticalAngle);
    orbitAngles.y = Repeat(orbitAngles.y, 360f);
    return orbitAngles;
}

static Vector3 GetLookPosition(Vector3 focusPoint, Vector3 lookDirection)
{
    return focusPoint - lookDirection * distance;
}

static void ShowCamera(string name, Vector2 orbitAngles, Vector2 input)
{
    orbitAngles = Rotate(orbitAngles, input, 0.5f);
    Vector3 focusPoint = new Vector3(0f, 0.5f, 0f);
    Vector3 p = GetLookPosition(focusPoint, GetLookDirection(orbitAngles));
    Console.WriteLine(FormattableString.Invariant(
        $"{name}: 縦 {orbitAngles.x:F0}、横 {orbitAngles.y:F0}"));
    Console.WriteLine(FormattableString.Invariant(
        $"({p.x:F2}, {p.y:F2}, {p.z:F2})"));
}

// Quaternion.Euler で作った向きに、Vector3.forward を掛けた結果と同じ
static Vector3 GetLookDirection(Vector2 orbitAngles)
{
    float x = orbitAngles.x * MathF.PI / 180f;
    float y = orbitAngles.y * MathF.PI / 180f;
    return new Vector3(
        MathF.Sin(y) * MathF.Cos(x), -MathF.Sin(x), MathF.Cos(y) * MathF.Cos(x));
}

// Mathf.Clamp と Mathf.Repeat と同じ計算
static float Clamp(float value, float min, float max) =>
    MathF.Max(min, MathF.Min(max, value));

static float Repeat(float value, float length) =>
    value - MathF.Floor(value / length) * length;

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

    public static Vector3 operator -(Vector3 a, Vector3 b) =>
        new Vector3(a.x - b.x, a.y - b.y, a.z - b.z);

    public static Vector3 operator *(Vector3 v, float s) =>
        new Vector3(v.x * s, v.y * s, v.z * s);
}
