Console.WriteLine("[一秒に 2 回出すゾーン]");
SpawnZone spawnZone = new SpawnZone(2f);
foreach (float deltaTime in new[] { 0.25f, 0.25f, 0.125f, 1f, 0.375f })
    Update(spawnZone, deltaTime);
Console.WriteLine("[自動では出さないゾーン]");
Update(new SpawnZone(0f), 1f);
Console.WriteLine("[一秒に 1.5 回出すゾーン]");
spawnZone = new SpawnZone(1.5f);
Update(spawnZone, 0.5f);
Update(spawnZone, 0.5f);

Collider a = new Collider("A", new Shape());
Collider b = new Collider("B", new Shape());
Collider c = new Collider("C", new Shape());
Collider d = new Collider("D", new Shape());
Collider e = new Collider("E", new Shape());
Collider f = new Collider("F", new Shape());
// 台は Shape ではない物
Collider stand = new Collider("台", null);

Console.WriteLine("[回収ゾーンに入る]");
KillZone killNow = new KillZone(0f);
KillZone killSlowly = new KillZone(1f);
Enter(killNow, a);
Enter(killSlowly, b);
Enter(new KillZone(2f), b);
Enter(killNow, b);
Enter(killNow, stand);
Enter(killSlowly, stand);
Enter(new KillZone(-1f), e);

Console.WriteLine("[生存ゾーンから出る]");
LifeZone lifeSlowly = new LifeZone(1.5f);
Exit(lifeSlowly, c);
Exit(lifeSlowly, c);
Exit(new LifeZone(0f), d);
Exit(lifeSlowly, stand);
Exit(new LifeZone(0.5f), f);

static void Update(SpawnZone zone, float deltaTime)
{
    zone.GameUpdate(deltaTime);
    float progress = NormalizeZero(zone.spawnProgress);
    Console.WriteLine(FormattableString.Invariant(
        $"{deltaTime:F3} 秒: {zone.shapeCount} 個、{progress:F2}"));
}

// 0 に負の符号が付いても、同じ 0 として表示する
static float NormalizeZero(float value) => value == 0f ? 0f : value;

static void Enter(KillZone zone, Collider other)
{
    zone.OnTriggerEnter(other);
    Console.WriteLine($"{other.name}: {other.State}");
}

static void Exit(LifeZone zone, Collider other)
{
    zone.OnTriggerExit(other);
    Console.WriteLine($"{other.name}: {other.State}");
}

class SpawnZone
{
    readonly float spawnSpeed;
    public float spawnProgress;
    public int shapeCount;

    public SpawnZone(float spawnSpeed) => this.spawnSpeed = spawnSpeed;

    public void GameUpdate(float deltaTime)
    {
        spawnProgress += deltaTime * spawnSpeed;
        while (spawnProgress >= 1f)
        {
            // 端数を残すと、長く動かしても一秒あたりの数がずれない
            spawnProgress -= 1f;
            SpawnShapes();
        }
    }

    void SpawnShapes() => shapeCount++;
}

class KillZone : ShapeZone
{
    public KillZone(float dyingDuration) : base(dyingDuration) { }

    public void OnTriggerEnter(Collider other) => Remove(other);
}

class LifeZone : ShapeZone
{
    public LifeZone(float dyingDuration) : base(dyingDuration) { }

    public void OnTriggerExit(Collider other) => Remove(other);
}

// 二つのゾーンは、知らせの受け方だけが違い、回収のしかたは同じ。
// 完成版では KillZone と LifeZone に分けて書く処理を、演習用にまとめた
abstract class ShapeZone
{
    readonly float dyingDuration;

    protected ShapeZone(float dyingDuration) =>
        this.dyingDuration = dyingDuration;

    protected void Remove(Collider other)
    {
        if (!other.TryGetComponent(out Shape shape)) return;
        if (dyingDuration <= 0f) shape.Die();
        else if (!shape.IsMarkedAsDying) shape.StartDying(dyingDuration);
    }
}

class Shape
{
    readonly List<float> dyingDurations = new List<float>();
    bool isActive = true;

    public bool IsMarkedAsDying => dyingDurations.Count > 0;

    public void Die() => isActive = false;

    // 縮む振る舞いを一つ足す
    public void StartDying(float duration) => dyingDurations.Add(duration);

    public string State
    {
        get
        {
            if (!isActive) return "工場へ戻った";
            string state = "";
            foreach (float duration in dyingDurations)
                state += FormattableString.Invariant($"{duration:F1} 秒で縮む ");
            return state == "" ? "そのまま" : state.Trim();
        }
    }
}

// Unity の型の代わりに、ここだけの小さな型を用意しています。
class Collider
{
    readonly Shape? shape;
    public readonly string name;

    public string State => shape == null ? "そのまま" : shape.State;

    public Collider(string name, Shape? shape)
    {
        this.name = name;
        this.shape = shape;
    }

    // 同じ物に Shape が付いていれば、渡して true を返す
    public bool TryGetComponent(out Shape found)
    {
        found = shape!;
        return shape != null;
    }
}
