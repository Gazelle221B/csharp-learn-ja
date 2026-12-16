// 4 フレームぶんの実時間(秒)です。3 枚目だけ時間がかかりました。
float[] frameDurations = { 0.01f, 0.02f, 0.04f, 0.01f };

int frames = 0;
float duration = 0f;
float bestDuration = float.MaxValue;
float worstDuration = 0f;
foreach (float frameDuration in frameDurations)
{
    frames += 1;
    duration += frameDuration;
    if (frameDuration < bestDuration) bestDuration = frameDuration;
    if (frameDuration > worstDuration) worstDuration = frameDuration;
}

float bestFps = 1f / bestDuration;
// TODO: 平均と最悪の FPS を、上で集めた値から求める
float averageFps = 0f;
float worstFps = 0f;

Console.WriteLine(FormattableString.Invariant($"最良 {bestFps:F0} FPS"));
Console.WriteLine(FormattableString.Invariant($"平均 {averageFps:F0} FPS"));
Console.WriteLine(FormattableString.Invariant($"最悪 {worstFps:F0} FPS"));
