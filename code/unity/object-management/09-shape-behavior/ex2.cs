Shape shape = new Shape();

Console.WriteLine("[進みながら揺れる]");
Borrow();
shape.AddBehavior<MovementShapeBehavior>().Velocity = new Vector3(2f, 0f, 0f);
AddOscillation(new Vector3(0f, 1f, 0f), 1f);
Step(0.25f, 0.25f, 0.25f, 0.125f);

Console.WriteLine("[返して、揺れだけで借りる]");
shape.Recycle();
Borrow();
AddOscillation(new Vector3(0f, 2f, 0f), 0.5f);
Step(0.5f, 1f);

Console.WriteLine("[返して、斜めに揺らす]");
shape.Recycle();
Borrow();
AddOscillation(new Vector3(1f, 0f, -1.5f), 0.25f);
Step(1f, 0.5f);

Console.WriteLine("[返して、逆側から揺らす]");
shape.Recycle();
Borrow();
AddOscillation(new Vector3(0f, 1f, 0f), -0.5f);
Step(0.5f, 1f);

Console.WriteLine("[返して、動かさない]");
shape.Recycle();
Borrow();
Step(0.5f);

Console.WriteLine("[動かす順番を見る]");
shape.Recycle();
Borrow();
foreach (string name in new[] { "一つ目", "二つ目", "三つ目" })
    shape.AddBehavior<ReportShapeBehavior>().Name = name;
Step(0.5f);

void Borrow() => shape.transform.localPosition = new Vector3(0f, 3f, 0f);

void AddOscillation(Vector3 offset, float frequency)
{
    OscillationShapeBehavior oscillation =
        shape.AddBehavior<OscillationShapeBehavior>();
    oscillation.Offset = offset;
    oscillation.Frequency = frequency;
}

void Step(params float[] deltaTimes)
{
    foreach (float deltaTime in deltaTimes)
    {
        shape.GameUpdate(deltaTime);
        Vector3 p = shape.transform.localPosition;
        string age = FormattableString.Invariant(
            $"{NormalizeZero(shape.Age):F3}");
        Console.WriteLine($"{age} 秒 {Format(p.x)} {Format(p.y)} {Format(p.z)}");
    }
}

static string Format(float value) =>
    FormattableString.Invariant($"{NormalizeZero(value):F2}");

// 0 に負の符号が付いても、同じ 0 として表示する
static float NormalizeZero(float value) => value == 0f ? 0f : value;

class Shape
{
    readonly List<ShapeBehavior> behaviorList = new List<ShapeBehavior>();
    public readonly Transform transform = new Transform();

    public float Age { get; private set; }

    public T AddBehavior<T>() where T : ShapeBehavior, new()
    {
        T behavior = ShapeBehaviorPool<T>.Get();
        behaviorList.Add(behavior);
        return behavior;
    }

    public void GameUpdate(float deltaTime)
    {
        // 波は年齢から決まるので、今回の分を先に進めておく
        Age += deltaTime;
        for (int i = 0; i < behaviorList.Count; i++)
            behaviorList[i].GameUpdate(this, deltaTime);
    }

    public void Recycle()
    {
        Age = 0f;
        foreach (ShapeBehavior behavior in behaviorList) behavior.Recycle();
        behaviorList.Clear();
    }
}

abstract class ShapeBehavior
{
    public abstract void GameUpdate(Shape shape, float deltaTime);
    public abstract void Recycle();
}

sealed class MovementShapeBehavior : ShapeBehavior
{
    public Vector3 Velocity { get; set; }

    public override void GameUpdate(Shape shape, float deltaTime) =>
        shape.transform.localPosition += Velocity * deltaTime;

    public override void Recycle() =>
        ShapeBehaviorPool<MovementShapeBehavior>.Reclaim(this);
}

sealed class OscillationShapeBehavior : ShapeBehavior
{
    public Vector3 Offset { get; set; }
    public float Frequency { get; set; }
    float previousOscillation;

    public override void GameUpdate(Shape shape, float deltaTime)
    {
        float oscillation = MathF.Sin(2f * MathF.PI * Frequency * shape.Age);
        shape.transform.localPosition +=
            Offset * (oscillation - previousOscillation);
        previousOscillation = oscillation;
    }

    public override void Recycle()
    {
        // 次に借りた形は、揺れの中心から始める
        previousOscillation = 0f;
        ShapeBehaviorPool<OscillationShapeBehavior>.Reclaim(this);
    }
}

// 順番を確かめるために、動いたことを表示するだけの振る舞い
sealed class ReportShapeBehavior : ShapeBehavior
{
    public string Name { get; set; } = "";

    public override void GameUpdate(Shape shape, float deltaTime) =>
        Console.WriteLine($"{Name}が動いた");

    public override void Recycle() =>
        ShapeBehaviorPool<ReportShapeBehavior>.Reclaim(this);
}

// 振る舞いの種類ごとに、使い終えた物を積んでおく
static class ShapeBehaviorPool<T> where T : ShapeBehavior, new()
{
    static readonly Stack<T> pool = new Stack<T>();

    public static T Get() => pool.Count > 0 ? pool.Pop() : new T();

    public static void Reclaim(T behavior) => pool.Push(behavior);
}

// Unity の型の代わりに、ここだけの小さな型を用意しています。
class Transform
{
    public Vector3 localPosition;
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

    public static Vector3 operator *(Vector3 v, float s) =>
        new Vector3(v.x * s, v.y * s, v.z * s);

    public static Vector3 operator *(float s, Vector3 v) => v * s;
}
