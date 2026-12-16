const float speed = 10f;
const float fixedDeltaTime = 0.02f;

// 領域から見た上向きの速さと、Acceleration の順です。
ShowAccelerate("ジャンプ台", -4f, 0f);
ShowAccelerate("持ち上げる領域", -4f, 10f);
ShowAccelerate("弱い力で持ち上げる", 8f, 5f);
ShowAccelerate("目標のすぐ手前", 9.875f, 10f);
ShowAccelerate("目標より速い", 12f, 10f);
ShowAccelerate("速い物がジャンプ台へ", 12f, 0f);

static float Accelerate(float velocityY, float acceleration)
{
    // 上から押し下げて、遅くしないようにする
    if (velocityY >= speed) return velocityY;
    if (acceleration > 0f)
    {
        velocityY = MoveTowards(
            velocityY, speed, acceleration * fixedDeltaTime);
    }
    else
    {
        velocityY = speed;
    }

    return velocityY;
}

static void ShowAccelerate(string name, float velocityY, float acceleration)
{
    float next = Accelerate(velocityY, acceleration);
    Console.WriteLine(name);
    Console.WriteLine(FormattableString.Invariant(
        $"{velocityY:F3} から {next:F3}"));
}

// Mathf.MoveTowards と同じ計算。目標を通り越さずに近付ける
static float MoveTowards(float current, float target, float maxDelta)
{
    if (MathF.Abs(target - current) <= maxDelta) return target;
    return current + MathF.Sign(target - current) * maxDelta;
}
