// 塔の土台の位置と、その上にある砲塔の位置です。
Vector3 tower = new Vector3(1f, 0f, -1f);
Vector3 turret = new Vector3(1f, 1.25f, -1f);
float targetingRange = 1.5f;
float damagePerSecond = 20f;

Enemy a = new Enemy { Name = "A", Scale = 1f, Health = 100f };
Enemy b = new Enemy { Name = "B", Scale = 0.5f, Health = 50f };
Enemy[] enemies = { b, a };

Enemy? target = null;
float laserLength = 0f;
Vector3 laserCenter = turret;

a.Position = new Vector3(2f, 0.25f, -1.5f);
b.Position = new Vector3(5f, 0.125f, 3f);
Update(1, 0.25f);
a.Position = new Vector3(0.4f, 0.25f, -0.2f);
b.Position = new Vector3(1.5f, 0.125f, -2f);
Update(2, 0.5f);
a.Position = new Vector3(-1f, 0.25f, 0.5f);
b.Position = new Vector3(0.6f, 0.125f, -2.2f);
Update(3, 0.125f);
b.Position = new Vector3(0f, 0.125f, -3f);
Update(4, 0.75f);

void GameUpdate(float deltaTime)
{
    // 追えたときは、右側の AcquireTarget は呼ばれない
    if (TrackTarget() || AcquireTarget())
    {
        Vector3 point = target!.Position;
        laserLength = Vector3.Distance(turret, point);
        // 立方体は中心から両側へ伸びるので、真ん中に置く
        laserCenter = turret + (point - turret) * 0.5f;
        target.Health -= damagePerSecond * deltaTime;
    }
    else
    {
        laserLength = 0f;
    }
}

bool TrackTarget()
{
    if (target != null && IsInRange(target)) return true;
    target = null;
    return false;
}

bool AcquireTarget()
{
    foreach (Enemy enemy in enemies)
    {
        if (!IsInRange(enemy)) continue;
        target = enemy;
        return true;
    }
    return false;
}

bool IsInRange(Enemy enemy)
{
    float x = tower.x - enemy.Position.x;
    float z = tower.z - enemy.Position.z;
    float radius = targetingRange + 0.125f * enemy.Scale;
    return x * x + z * z <= radius * radius;
}

void Update(int number, float deltaTime)
{
    GameUpdate(deltaTime);
    string name = target == null ? "相手なし" : $"敵 {target.Name}";
    Console.WriteLine($"{number} 回目 {name}");
    Console.WriteLine(FormattableString.Invariant(
        $"  体力 {a.Health:F1} と {b.Health:F1}"));
    Console.WriteLine(FormattableString.Invariant(
        $"  長さ {laserLength:F2}"));
    if (laserLength == 0f) return;
    Vector3 c = laserCenter;
    Console.WriteLine(FormattableString.Invariant(
        $"  中心 ({c.x:F2}, {c.y:F2}, {c.z:F2})"));
}

class Enemy
{
    public string Name = "";
    public Vector3 Position;
    public float Scale, Health;
}

// Unity の型の代わりに、ここだけの小さな型を用意しています。
// 足し算と引き算、数との掛け算ができます。
struct Vector3
{
    public float x, y, z;

    public Vector3(float x, float y, float z)
    {
        this.x = x;
        this.y = y;
        this.z = z;
    }

    public static float Distance(Vector3 a, Vector3 b)
    {
        Vector3 d = b - a;
        return MathF.Sqrt(d.x * d.x + d.y * d.y + d.z * d.z);
    }

    public static Vector3 operator +(Vector3 a, Vector3 b) =>
        new Vector3(a.x + b.x, a.y + b.y, a.z + b.z);

    public static Vector3 operator -(Vector3 a, Vector3 b) =>
        new Vector3(a.x - b.x, a.y - b.y, a.z - b.z);

    public static Vector3 operator *(Vector3 v, float s) =>
        new Vector3(v.x * s, v.y * s, v.z * s);

    public static Vector3 operator *(float s, Vector3 v) => v * s;
}
