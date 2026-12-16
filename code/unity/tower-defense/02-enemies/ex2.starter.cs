Enemy first = new Enemy
{
    Speed = 1f, PathOffset = 0.25f,
    Route = new[]
    {
        Section.Spawn, Section.TurnRight, Section.Straight,
        Section.TurnLeft, Section.Goal,
    },
};
Enemy second = new Enemy
{
    Speed = 1.25f, PathOffset = -0.125f,
    Route = new[]
    {
        Section.Spawn, Section.TurnLeft, Section.TurnAround,
        Section.TurnRight, Section.Goal,
    },
};

Walk("一体目", first,
    new[] { 0.25f, 0.25f, 0.25f, 0.5f, 1.5f, 0.403f, 0.597f });
Walk("二体目", second, new[] { 0.3f, 0.25f, 1f, 0.5f, 1f });

// 一秒あたりに、進み具合をどれだけ増やすか
static float GetProgressFactor(Enemy enemy, Section section)
{
    // 出発と目的地は半マスなので、長さ 0.5
    if (section == Section.Spawn || section == Section.Goal)
        return enemy.Speed / 0.5f;
    if (section == Section.Straight) return enemy.Speed;
    if (section == Section.TurnAround)
    {
        float turnRadius = MathF.Max(MathF.Abs(enemy.PathOffset), 0.2f);
        return enemy.Speed / (MathF.PI * turnRadius);
    }

    // TODO: 右折と左折の半径と、四分の一の円の長さを求める
    float radius = 0.5f;
    float length = radius;
    return enemy.Speed / length;
}

static bool GameUpdate(Enemy enemy, float deltaTime)
{
    // TODO: 進み具合を増やし、1 以上の間は、次の区間へ余った秒数を渡す
    return true;
}

static bool PrepareNextSection(Enemy enemy)
{
    enemy.Index++;
    if (enemy.Index >= enemy.Route.Length) return false;
    enemy.ProgressFactor = GetProgressFactor(enemy, enemy.Route[enemy.Index]);
    return true;
}

static void Walk(string title, Enemy enemy, float[] updates)
{
    Console.WriteLine(title);
    enemy.ProgressFactor = GetProgressFactor(enemy, enemy.Route[0]);
    foreach (float deltaTime in updates)
    {
        string state = GameUpdate(enemy, deltaTime)
            ? Name(enemy.Route[enemy.Index])
                + FormattableString.Invariant(
                    $" {NormalizeZero(enemy.Progress):F2}")
            : "到着";
        Console.WriteLine(
            FormattableString.Invariant($"{deltaTime:F3} 秒進む {state}"));
    }
}

// 0 に負の符号が付いても、同じ 0 として表示する
static float NormalizeZero(float value) => value == 0f ? 0f : value;

static string Name(Section section) => section switch
{
    Section.Spawn => "出発",
    Section.Straight => "直進",
    Section.TurnRight => "右折",
    Section.TurnLeft => "左折",
    Section.TurnAround => "反転",
    _ => "目的地",
};

enum Section { Spawn, Straight, TurnRight, TurnLeft, TurnAround, Goal }

class Enemy
{
    public float Speed, PathOffset, Progress, ProgressFactor;
    public Section[] Route = Array.Empty<Section>();
    public int Index;
}
