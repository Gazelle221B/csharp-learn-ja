int playerHealth = 3;

// 敵の体力、目的地までの道の長さ、塔が一秒に減らす体力です。
// 最後に 0.3 と書いた敵は、0.3 秒ごとに進める。書かなければ 0.25 秒
Run("A: 目的地へ着く", new Enemy { Health = 100f, Remaining = 1.5f }, 0f);
Run("B: 道の途中で倒れる", new Enemy { Health = 36.5f, Remaining = 6f },
    40f, 0.3f);
Run("C: 着く寸前に倒れる", new Enemy { Health = 50f, Remaining = 2f }, 80f);
Run("D: 0.3 秒ごとに進める", new Enemy { Health = 100f, Remaining = 1f },
    0f, 0.3f);
Run("E: 体力 0 で登場する", new Enemy { Health = 0f, Remaining = 2f }, 0f);

bool GameUpdate(Enemy enemy, float deltaTime)
{
    float introLength = 0.5f;
    float exitLength = 1f;
    float speed = 2f;
    enemy.ClipTime += deltaTime;
    if (enemy.Clip == Clip.Intro)
    {
        if (enemy.ClipTime < introLength) return true;
        Play(enemy, Clip.Move);
        enemy.CanTarget = true;
    }
    else if (enemy.Clip != Clip.Move)
    {
        // 姿が消えるまで盤面に残し、道も体力も調べない
        return enemy.ClipTime < exitLength;
    }

    if (enemy.Health <= 0f)
    {
        Play(enemy, Clip.Dying);
        enemy.CanTarget = false;
        return true;
    }

    // ここから先は、移動中の敵だけが進む
    enemy.Remaining -= speed * deltaTime;
    if (enemy.Remaining <= 0f)
    {
        playerHealth--;
        Play(enemy, Clip.Outro);
        enemy.CanTarget = false;
    }
    return true;
}

static void Play(Enemy enemy, Clip clip)
{
    enemy.Clip = clip;
    enemy.ClipTime = 0f;
}

void Run(string title, Enemy enemy, float damagePerSecond,
    float deltaTime = 0.25f)
{
    string before = "";
    Console.WriteLine(title);
    // 書き間違えても終わるように、20 回で止める
    for (int step = 1; step <= 20; step++)
    {
        bool alive = GameUpdate(enemy, deltaTime);
        string state = alive
            ? $"{Name(enemy.Clip)} {(enemy.CanTarget ? "狙える" : "狙えない")}"
            : "取り除く";
        // 様子が変わったときだけ表示する
        if (state != before)
            Console.WriteLine(FormattableString.Invariant(
                $"{step * deltaTime:F2} 秒 {state}"));
        before = state;
        if (!alive) break;

        // 塔は、敵が動いた後で、狙える敵だけを撃つ
        if (enemy.CanTarget) enemy.Health -= damagePerSecond * deltaTime;
    }
    Console.WriteLine(
        FormattableString.Invariant($"プレイヤーの体力 {playerHealth}"));
}

static string Name(Clip clip) => clip switch
{
    Clip.Intro => "登場",
    Clip.Move => "移動",
    Clip.Outro => "退場",
    _ => "倒れる",
};

enum Clip { Intro, Move, Outro, Dying }

class Enemy
{
    public Clip Clip = Clip.Intro;
    public float ClipTime, Health, Remaining;
    public bool CanTarget;
}
