const float gravityY = -9.81f;
const float fixedDeltaTime = 0.02f;
const float waterDrag = 2f;
const float swimThreshold = 0.5f;
const float maxSwimSpeed = 5f;
const float maxSwimAcceleration = 10f;

// 上下の速度、沈んだ割合、浮力、上下の入力の順です。
ShowStep("水の外", 2f, -0.25f, 1f, 1f);
ShowStep("浅い所", 2f, 0.25f, 1f, 1f);
ShowStep("泳げる境目で上へ", -2f, 0.5f, 1f, 1f);
ShowStep("境目より深い所で上へ", -1f, 0.75f, 1f, 1f);
ShowStep("深い所で上へ", -2f, 1f, 1f, 1f);
ShowStep("強い浮力で下へ", 1f, 1f, 1.5f, -1f);
ShowStep("沈みながらさらに下へ", -1f, 1f, 1f, -1f);
ShowStep("入力を離して減速", 2f, 1f, 1f, 0f);
ShowStep("入力なしで沈む", -2f, 1f, 1f, 0f);
ShowStep("止まった所から浮く", 0f, 0.75f, 1.5f, 0f);
ShowStep("最高速で上へ", 5f, 0.5f, 1f, 1f);

static float FixedUpdateY(
    float velocityY, float submergence, float buoyancy, float swimInput)
{
    // 水面より上では割合が負になるので、水の力を働かせない
    bool inWater = submergence > 0f;
    // 先に弱めてから泳ぐ力を足すと、入力に反応しやすい
    if (inWater) velocityY *= 1f - waterDrag * submergence * fixedDeltaTime;
    if (submergence >= swimThreshold)
    {
        velocityY = MoveTowards(velocityY, swimInput * maxSwimSpeed,
            maxSwimAcceleration * fixedDeltaTime);
    }

    if (inWater)
    {
        velocityY += gravityY *
            ((1f - buoyancy * submergence) * fixedDeltaTime);
    }
    else
    {
        velocityY += gravityY * fixedDeltaTime;
    }

    return velocityY;
}

static void ShowStep(string name, float velocityY,
    float submergence, float buoyancy, float swimInput)
{
    float next = FixedUpdateY(velocityY, submergence, buoyancy, swimInput);
    Console.WriteLine(name);
    Console.WriteLine(FormattableString.Invariant(
        $"{velocityY:F0} から {next:F3}"));
}

// Mathf.MoveTowards と同じ計算。目標を通り越さずに近付ける
static float MoveTowards(float current, float target, float maxDelta)
{
    if (MathF.Abs(target - current) <= maxDelta) return target;
    return current + MathF.Sign(target - current) * maxDelta;
}
