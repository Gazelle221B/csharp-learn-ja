List<Func<string>> calls = [];
for (int i = 1; i <= 4; i++)
{
    // TODO: この回の番号を、ループの中で別の変数に写してから使う
    calls.Add(() => $"{i} 番の方どうぞ");
}

// 確かめる側(書き換えない)。ループが終わってから、逆の順に呼ぶ。最後に 2 番をもう一度呼ぶ
for (int k = calls.Count - 1; k >= 0; k--)
{
    Console.WriteLine(calls[k]());
}
Console.WriteLine(calls[1]());
