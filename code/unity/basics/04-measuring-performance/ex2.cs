const float functionDuration = 1f;
const float transitionDuration = 0.5f;
Console.WriteLine(FormattableString.Invariant(
    $"通常の長さ {functionDuration:F1} 秒"));
Console.WriteLine(FormattableString.Invariant(
    $"切り替えの長さ {transitionDuration:F1} 秒"));

float duration = 0f;
bool transitioning = false;

// 変化が見やすいように、1 フレームの秒数を長めにしています。
float[] deltaTimes =
{
    0.375f, 0.375f, 0.375f, 0.375f, 0.5f, 0.5f, 0.25f, 0.375f,
};
for (int frame = 1; frame <= deltaTimes.Length; frame++)
{
    Update(deltaTimes[frame - 1]);
    string state = transitioning ? "切り替え中" : "通常";
    Console.WriteLine(FormattableString.Invariant(
        $"{frame} 枚目 {state} {duration:F3} 秒"));
}

void Update(float deltaTime)
{
    duration += deltaTime;
    if (transitioning)
    {
        if (duration >= transitionDuration)
        {
            // 0 にせずに引いて、余った時間を次の状態へ繰り越す
            duration -= transitionDuration;
            transitioning = false;
        }
    }
    else if (duration >= functionDuration)
    {
        duration -= functionDuration;
        transitioning = true;
    }
}
