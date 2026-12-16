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

    // 横ずれの分だけ、右折は内側、左折は外側の円を通る
    float radius = section == Section.TurnRight
        ? 0.5f - enemy.PathOffset : 0.5f + enemy.PathOffset;
    float length = MathF.PI * radius / 2f;
    return enemy.Speed / length;
}

static bool GameUpdate(Enemy enemy, float deltaTime)
{
    enemy.Progress += deltaTime * enemy.ProgressFactor;
    while (enemy.Progress >= 1f)
    {
        // 次の区間は長さが違うので、余りを秒数に戻しておく
        float remainingTime = (enemy.Progress - 1f) / enemy.ProgressFactor;
        if (!PrepareNextSection(enemy)) return false;
        enemy.Progress = remainingTime * enemy.ProgressFactor;
    }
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
