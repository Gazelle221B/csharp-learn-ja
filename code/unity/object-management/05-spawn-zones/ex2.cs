CubeSpawnZone inside = new CubeSpawnZone(
    false, new Vector3(0f, 0f, 0f), new Vector3(1f, 1f, 1f));
CubeSpawnZone surface = new CubeSpawnZone(
    true, new Vector3(0f, 0f, 0f), new Vector3(1f, 1f, 1f));
CubeSpawnZone wide = new CubeSpawnZone(
    true, new Vector3(1f, 2f, 3f), new Vector3(4f, 2f, 8f));

// 後ろに並ぶのは、乱数の代わりに順番に使う 0 以上 1 未満の数です。
Show("箱の中", inside, 0.75f, 0.25f, 0.875f);
Show("左の面へ寄せる", surface, 0.25f, 0.75f, 0.625f, 0f);
Show("上の面へ寄せる", surface, 0.25f, 0.75f, 0.625f, 0.5f);
Show("奥の面へ寄せる", surface, 0.25f, 0.75f, 0.5f, 0.875f);
Show("広げて動かした箱", wide, 0.25f, 0.375f, 0.75f, 0.5f);

CompositeSpawnZone composite = new CompositeSpawnZone(
    new SpawnZone[] { inside, surface, wide });
Show("複合の 0 番", composite, 0.25f, 0.75f, 0.25f, 0.875f);
Show("複合の 2 番", composite, 0.875f, 0.75f, 0.25f, 0.25f, 0.25f);

CompositeSpawnZone outer = new CompositeSpawnZone(
    new SpawnZone[] { surface, composite });
Show("複合の中の複合", outer, 0.5f, 0.5f, 0.75f, 0.25f, 0.625f, 0.25f);
Show("外でも中でも最後を選ぶ", outer, 0.875f, 0.875f, 0.25f, 0.75f, 0.5f, 0f);

static void Show(string title, SpawnZone zone, params float[] values)
{
    Random.Prepare(values);
    Vector3 p = zone.SpawnPoint;
    Console.WriteLine(title);
    Console.WriteLine($"({Format(p.x)}, {Format(p.y)}, {Format(p.z)})");
    if (Random.Left > 0) Console.WriteLine($"使わない数が {Random.Left} 個");
}

static string Format(float value) =>
    FormattableString.Invariant($"{NormalizeZero(value):F3}");

// 0 に負の符号が付いても、同じ 0 として表示する
static float NormalizeZero(float value) => value == 0f ? 0f : value;

abstract class SpawnZone
{
    public abstract Vector3 SpawnPoint { get; }
}

class CubeSpawnZone : SpawnZone
{
    readonly bool surfaceOnly;
    readonly Vector3 position, scale;

    public CubeSpawnZone(bool surfaceOnly, Vector3 position, Vector3 scale)
    {
        this.surfaceOnly = surfaceOnly;
        this.position = position;
        this.scale = scale;
    }

    public override Vector3 SpawnPoint
    {
        get
        {
            Vector3 p = new Vector3(0f, 0f, 0f);
            p.x = Random.Range(-0.5f, 0.5f);
            p.y = Random.Range(-0.5f, 0.5f);
            p.z = Random.Range(-0.5f, 0.5f);
            if (surfaceOnly)
            {
                // 整数の Range は右端を含まないので、0・1・2 を選ぶには 3
                int axis = Random.Range(0, 3);
                p[axis] = p[axis] < 0f ? -0.5f : 0.5f;
            }
            return TransformPoint(p);
        }
    }

    // 向きを変えない箱なので、大きさと位置だけを使う
    Vector3 TransformPoint(Vector3 p) => new Vector3(
        p.x * scale.x + position.x,
        p.y * scale.y + position.y,
        p.z * scale.z + position.z);
}

class CompositeSpawnZone : SpawnZone
{
    readonly SpawnZone[] spawnZones;

    public CompositeSpawnZone(SpawnZone[] spawnZones) =>
        this.spawnZones = spawnZones;

    public override Vector3 SpawnPoint
    {
        get
        {
            int index = Random.Range(0, spawnZones.Length);
            return spawnZones[index].SpawnPoint;
        }
    }
}

// Unity の型の代わりに、ここだけの小さな型を用意しています。
static class Random
{
    static readonly Queue<float> values = new Queue<float>();

    public static int Left => values.Count;

    public static void Prepare(float[] next)
    {
        values.Clear();
        foreach (float value in next) values.Enqueue(value);
    }

    public static float Range(float min, float max) =>
        min + (max - min) * values.Dequeue();

    // 整数では、max そのものは選ばない
    public static int Range(int min, int max) =>
        min + (int)((max - min) * values.Dequeue());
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

    // 0・1・2 の番号で x・y・z を読み書きする
    public float this[int index]
    {
        get => index == 0 ? x : index == 1 ? y : z;
        set
        {
            if (index == 0) x = value;
            else if (index == 1) y = value;
            else z = value;
        }
    }
}
