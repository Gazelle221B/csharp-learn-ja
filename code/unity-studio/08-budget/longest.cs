// 1 コマにかかった時間(ミリ秒)。目標は 33 以内
Show("会場だけ", 12, 18);
Show("紙ふぶき", 14, 41);
Show("来場者 100 人", 38, 20);

void Show(string scene, int cpu, int gpu)
{
    int longest = Math.Max(cpu, gpu);
    string where = cpu > gpu ? "CPU" : "GPU";
    string result = longest <= 33 ? "収まる" : $"{where} から調べる";
    Console.WriteLine($"{scene}: 長いほう {longest} ms、{result}");
}
