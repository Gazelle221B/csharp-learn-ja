// 2 つ目の数は、何刻み目の後でボタンを離すかです。0 なら離しません。
// 4 つ目の数は刻みの長さ（秒）です。書かなければ 0.066 になります。
Jump("長押し", 0, 5);
Jump("すぐ離す", 1, 6);
Jump("遅れて離す", 3, 4);
Jump("短い刻み", 3, 4, 0.04f);

static void Jump(
    string name, int releaseAfter, int steps, float dt = 0.066f)
{
    // 床の上で、ボタンを押したところから始める
    Runner runner = new Runner { Y = 0.5f, JumpRemaining = 0.2f };
    Console.WriteLine(name);
    for (int step = 1; step <= steps; step++)
    {
        Run(runner, dt);
        Console.WriteLine(FormattableString.Invariant(
            $"{step} 刻み目 Y {runner.Y:F2} 速さ {runner.SpeedY:F2}"));
        if (step == releaseAfter) EndJumping(runner);
    }
    Console.WriteLine(FormattableString.Invariant(
        $"上へ押す残り {NormalizeZero(runner.JumpRemaining):F4}"));
}

// 0 に負の符号が付いても、同じ 0 として表示する
static float NormalizeZero(float value) => value == 0f ? 0f : value;

static void EndJumping(Runner runner)
{
    float shortest = 0.08f;
    float longest = 0.2f;
    // TODO: 上へ押す残り時間を減らす
}

static void Run(Runner runner, float dt)
{
    float jumpAcceleration = 100f;
    float gravity = 40f;
    // TODO: 残り時間があれば上へ加速し、なければ重力を掛ける。
    //       その後で、高さを進める
}

class Runner
{
    public float Y, SpeedY, JumpRemaining;
}
