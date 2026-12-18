List<Func<string>> calls = [];
for (int i = 1; i <= 4; i++)
{
    // TODO: この回の番号を、ループの中で別の変数に写してから使う
    calls.Add(() => $"{i} 番の方どうぞ");
}

// 確かめる側(書き換えない)。ループが終わってから、まとめて呼ぶ
foreach (Func<string> call in calls)
{
    Console.WriteLine(call());
}
