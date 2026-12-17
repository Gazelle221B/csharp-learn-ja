PointSpawnZone forward = new PointSpawnZone(
    "青", MovementDirection.Forward, 2f, new Vector3(1f, 2f, 3f));
PointSpawnZone upward = new PointSpawnZone(
    "赤", MovementDirection.Upward, 2f, new Vector3(4f, 0f, 0f));
// 中心 (1, 0, 0) から見ると (3, 4, 0) の方にある点
PointSpawnZone outward = new PointSpawnZone(
    "緑", MovementDirection.Outward, 1.5f, new Vector3(4f, 4f, 0f));
PointSpawnZone center = new PointSpawnZone(
    "緑", MovementDirection.Outward, 1.5f, new Vector3(1f, 0f, 0f));
PointSpawnZone random = new PointSpawnZone(
    "白", MovementDirection.Random, 3f, new Vector3(0f, 0f, 5f));

Console.WriteLine("[一つのゾーン]");
foreach (SpawnZone zone in new[] { forward, upward, outward, center, random })
    Spawn(zone);

PointSpawnZone turned = new PointSpawnZone(
    "紫", MovementDirection.Forward, 2f, new Vector3(1f, 1f, 1f));
turned.TurnRight();
Spawn(turned);

SpawnZone[] children = { forward, upward, outward };
Console.WriteLine("[子の設定を使う]");
CompositeSpawnZone composite = new CompositeSpawnZone(
    children, false, MovementDirection.Upward, 1f);
for (int i = 0; i < 4; i++) Spawn(composite);

Console.WriteLine("[親の設定でそろえる]");
CompositeSpawnZone parent = new CompositeSpawnZone(
    children, true, MovementDirection.Upward, 0.5f);
for (int i = 0; i < 4; i++) Spawn(parent);

static void Spawn(SpawnZone zone)
{
    // プールから借りた形に、前の色と速さが残っていることにする
    Shape shape = new Shape { color = "前", Velocity = new Vector3(9f, 9f, 9f) };
    zone.ConfigureSpawn(shape);
    Console.WriteLine($"{shape.color} {Format(shape.transform.localPosition)}");
    Console.WriteLine($"速さ {Format(shape.Velocity)}");
}

static string Format(Vector3 v) => FormattableString.Invariant(
    $"({NormalizeZero(v.x):F1}, {NormalizeZero(v.y):F1}, {NormalizeZero(v.z):F1})");

// 0 に負の符号が付いても、同じ 0 として表示する
static float NormalizeZero(float value) => value == 0f ? 0f : value;

enum MovementDirection { Forward, Upward, Outward, Random }

struct SpawnConfiguration
{
    public MovementDirection movementDirection;
    public float speed;
    public string color;
}

abstract class SpawnZone
{
    // どのゾーンも中心は (1, 0, 0) で、右へ少し傾いている
    protected readonly Transform transform = new Transform
    {
        position = new Vector3(1f, 0f, 0f),
        up = new Vector3(0.6f, 0.8f, 0f),
        forward = new Vector3(0f, 0f, 1f),
    };
    protected SpawnConfiguration spawnConfig;

    public abstract Vector3 SpawnPoint { get; }

    public virtual void ConfigureSpawn(Shape shape)
    {
        Transform t = shape.transform;
        t.localPosition = SpawnPoint;
        shape.color = spawnConfig.color;

        Vector3 direction;
        switch (spawnConfig.movementDirection)
        {
            case MovementDirection.Upward:
                direction = transform.up;
                break;
            case MovementDirection.Outward:
                // 遠い点ほど速くならないように、長さを 1 にそろえる
                direction = (t.localPosition - transform.position).normalized;
                break;
            case MovementDirection.Random:
                direction = Random.onUnitSphere;
                break;
            default:
                direction = transform.forward;
                break;
        }
        shape.Velocity = direction * spawnConfig.speed;
    }
}

// 決まった一点から形を出すゾーン
class PointSpawnZone : SpawnZone
{
    readonly Vector3 point;

    public override Vector3 SpawnPoint => point;

    public PointSpawnZone(string color, MovementDirection direction,
        float speed, Vector3 point)
    {
        spawnConfig.color = color;
        spawnConfig.movementDirection = direction;
        spawnConfig.speed = speed;
        this.point = point;
    }

    // 傾いた上向きを軸にして、ゾーンを右へ 90 度回す
    public void TurnRight() =>
        transform.forward = new Vector3(0.8f, -0.6f, 0f);
}

class CompositeSpawnZone : SpawnZone
{
    readonly SpawnZone[] spawnZones;
    readonly bool overrideConfig;
    int nextSequentialIndex;

    // 場所だけは、いつも子ゾーンから借りる
    public override Vector3 SpawnPoint =>
        spawnZones[NextIndex()].SpawnPoint;

    public CompositeSpawnZone(SpawnZone[] spawnZones, bool overrideConfig,
        MovementDirection direction, float speed)
    {
        this.spawnZones = spawnZones;
        this.overrideConfig = overrideConfig;
        spawnConfig.color = "橙";
        spawnConfig.movementDirection = direction;
        spawnConfig.speed = speed;
    }

    public override void ConfigureSpawn(Shape shape)
    {
        if (overrideConfig)
        {
            base.ConfigureSpawn(shape);
        }
        else
        {
            spawnZones[NextIndex()].ConfigureSpawn(shape);
        }
    }

    int NextIndex()
    {
        int index = nextSequentialIndex++;
        if (nextSequentialIndex >= spawnZones.Length) nextSequentialIndex = 0;
        return index;
    }
}

class Shape
{
    public readonly Transform transform = new Transform();
    public string color = "";
    public Vector3 Velocity { get; set; }
}

// Unity の型の代わりに、ここだけの小さな型を用意しています。
class Transform
{
    public Vector3 position, localPosition, up, forward;
}

static class Random
{
    // 結果を比べられるように、いつも左向きを返す
    public static Vector3 onUnitSphere => new Vector3(-1f, 0f, 0f);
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

    // 向きを保って長さを 1 にする。長さがなければ 0 のまま返す
    public Vector3 normalized
    {
        get
        {
            float length = MathF.Sqrt(x * x + y * y + z * z);
            if (length == 0f) return this;
            return new Vector3(x / length, y / length, z / length);
        }
    }

    public static Vector3 operator -(Vector3 a, Vector3 b) =>
        new Vector3(a.x - b.x, a.y - b.y, a.z - b.z);

    public static Vector3 operator *(Vector3 v, float s) =>
        new Vector3(v.x * s, v.y * s, v.z * s);
}
