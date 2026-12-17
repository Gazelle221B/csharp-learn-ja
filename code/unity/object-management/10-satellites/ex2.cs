// 最後の二つの数は、円の半径と、一秒に回る回数です。
Console.WriteLine("[動く親を追う]");
Shape parent = new Shape();
parent.transform.localPosition = new Vector3(1f, 2f, 3f);
parent.AddBehavior<MovementShapeBehavior>().Velocity =
    new Vector3(2f, 0f, 0f);
Shape satellite = CreateSatellite(parent, 1.5f, 0.5f);
Step(parent, satellite, 0.5f);
Step(parent, satellite, 0.5f);
Step(parent, satellite, 0.25f);

Console.WriteLine("[親が返され、借り直された]");
parent.Recycle();
parent.transform.localPosition = new Vector3(9f, 9f, 9f);
Step(parent, satellite, 0.25f);
Step(parent, satellite, 0.5f);

Console.WriteLine("[作った直後に親が消えた]");
satellite = CreateSatellite(parent, 1.5f, 0.5f);
parent.Recycle();
Step(parent, satellite, 0.5f);
Step(parent, satellite, 0.5f);

Console.WriteLine("[0 秒の更新で離れた]");
satellite = CreateSatellite(parent, 1.5f, 0.5f);
Step(parent, satellite, 0.5f);
parent.Recycle();
Step(parent, satellite, 0f);
Step(parent, satellite, 0.5f);

Console.WriteLine("[大きくゆっくり回る]");
satellite = CreateSatellite(parent, 2f, 0.25f);
Step(parent, satellite, 0.5f);
Step(parent, satellite, 0.5f);
parent.Recycle();
Step(parent, satellite, 0.5f);
Step(parent, satellite, 0.25f);

Console.WriteLine("[親を決めていない]");
satellite = new Shape();
satellite.AddBehavior<SatelliteShapeBehavior>();
Step(parent, satellite, 0.5f);

static Shape CreateSatellite(Shape parent, float radius, float frequency)
{
    Shape shape = new Shape();
    shape.AddBehavior<SatelliteShapeBehavior>().Initialize(
        shape, parent, radius, frequency);
    return shape;
}

static void Step(Shape parent, Shape satellite, float deltaTime)
{
    parent.GameUpdate(deltaTime);
    satellite.GameUpdate(deltaTime);
    Vector3 p = satellite.transform.localPosition;
    Console.WriteLine($"{satellite.BehaviorNames} "
        + $"{Format(p.x)} {Format(p.y)} {Format(p.z)}");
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
    public int InstanceId { get; private set; }

    public string BehaviorNames
    {
        get
        {
            string names = "";
            foreach (ShapeBehavior behavior in behaviorList)
                names += behavior.Name;
            return names;
        }
    }

    public T AddBehavior<T>() where T : ShapeBehavior, new()
    {
        T behavior = new T();
        behaviorList.Add(behavior);
        return behavior;
    }

    public void GameUpdate(float deltaTime)
    {
        Age += deltaTime;
        for (int i = 0; i < behaviorList.Count; i++)
        {
            // false を返した振る舞いは外し、詰めて来た次の物も更新する
            if (!behaviorList[i].GameUpdate(this, deltaTime))
                behaviorList.RemoveAt(i--);
        }
    }

    public void Recycle()
    {
        Age = 0f;
        InstanceId += 1;
        behaviorList.Clear();
    }
}

abstract class ShapeBehavior
{
    public abstract string Name { get; }
    public abstract bool GameUpdate(Shape shape, float deltaTime);
}

sealed class MovementShapeBehavior : ShapeBehavior
{
    public Vector3 Velocity { get; set; }
    public override string Name => "直進";

    public override bool GameUpdate(Shape shape, float deltaTime)
    {
        shape.transform.localPosition += Velocity * deltaTime;
        return true;
    }
}

sealed class SatelliteShapeBehavior : ShapeBehavior
{
    ShapeInstance focalShape;
    float frequency;
    Vector3 cosOffset, sinOffset, previousPosition;

    public override string Name => "周回";

    public void Initialize(
        Shape shape, Shape focalShape, float radius, float frequency)
    {
        this.focalShape = new ShapeInstance(focalShape);
        this.frequency = frequency;
        // 完成版では斜めにも傾ける円を、ここでは床と平行にする
        cosOffset = new Vector3(radius, 0f, 0f);
        sinOffset = new Vector3(0f, 0f, radius);
        GameUpdate(shape, 0f);
        previousPosition = shape.transform.localPosition;
    }

    public override bool GameUpdate(Shape shape, float deltaTime)
    {
        if (focalShape.IsValid)
        {
            float angle = 2f * MathF.PI * frequency * shape.Age;
            // 離れる時に速度を求めるため、動かす前の位置を残す
            previousPosition = shape.transform.localPosition;
            shape.transform.localPosition =
                focalShape.Shape.transform.localPosition
                + cosOffset * MathF.Cos(angle) + sinOffset * MathF.Sin(angle);
            return true;
        }

        shape.AddBehavior<MovementShapeBehavior>().Velocity = deltaTime > 0f
            ? (shape.transform.localPosition - previousPosition) / deltaTime
            : new Vector3(0f, 0f, 0f);
        return false;
    }
}

// 形と、組を作った時の貸出番号を一緒に覚える
struct ShapeInstance
{
    readonly int instanceId;

    public Shape Shape { get; }
    // 何も入れていない組では、形が null なので番号を読まない
    public bool IsValid => Shape != null && Shape.InstanceId == instanceId;

    public ShapeInstance(Shape shape)
    {
        Shape = shape;
        instanceId = shape.InstanceId;
    }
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

    public static Vector3 operator -(Vector3 a, Vector3 b) =>
        new Vector3(a.x - b.x, a.y - b.y, a.z - b.z);

    public static Vector3 operator *(Vector3 v, float s) =>
        new Vector3(v.x * s, v.y * s, v.z * s);

    public static Vector3 operator *(float s, Vector3 v) => v * s;

    public static Vector3 operator /(Vector3 v, float s) =>
        new Vector3(v.x / s, v.y / s, v.z / s);
}
