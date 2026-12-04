using System.Diagnostics;

string line = "箱数=42";
const int repeats = 10_000;

// 最初の準備にかかる時間が片方だけに混ざるのを避けます。
int.Parse(line.Substring(3));
int.Parse(line.AsSpan(3));

var watch = Stopwatch.StartNew();
int copyTotal = 0;
for (int i = 0; i < repeats; i++)
{
    copyTotal += int.Parse(line.Substring(3));
}
watch.Stop();
long copyTicks = watch.ElapsedTicks;

watch.Restart();
int windowTotal = 0;
for (int i = 0; i < repeats; i++)
{
    windowTotal += int.Parse(line.AsSpan(3));
}
watch.Stop();
long windowTicks = watch.ElapsedTicks;

Console.WriteLine($"切り出し: {copyTotal}");
Console.WriteLine($"窓: {windowTotal}");
Console.WriteLine($"計測終了: {!watch.IsRunning}");
// 計測値を調べるときは、次の二行の // を外します。
// Console.WriteLine($"切り出しの目盛り数: {copyTicks}");
// Console.WriteLine($"窓の目盛り数: {windowTicks}");
