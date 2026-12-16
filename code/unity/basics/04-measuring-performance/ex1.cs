// 4 フレームぶんの実時間(秒)です。3 枚目だけ時間がかかりました。
float[] frameDurations = { 0.01f, 0.01f, 0.04f, 0.02f };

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
// 平均は、枚数の合計を時間の合計で割る
float averageFps = frames / duration;
// いちばん長くかかったフレームが、最悪の FPS になる
float worstFps = 1f / worstDuration;

Console.WriteLine(FormattableString.Invariant($"最良 {bestFps:F0} FPS"));
Console.WriteLine(FormattableString.Invariant($"平均 {averageFps:F0} FPS"));
Console.WriteLine(FormattableString.Invariant($"最悪 {worstFps:F0} FPS"));
