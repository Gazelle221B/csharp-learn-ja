List<Func<string>> calls = [];
for (int i = 1; i <= 4; i++)
{
    int number = i;
    calls.Add(() => $"{number} 番の方どうぞ");
}

// 確かめる側(書き換えない)。ループが終わってから、まとめて呼ぶ
foreach (Func<string> call in calls)
{
    Console.WriteLine(call());
}
