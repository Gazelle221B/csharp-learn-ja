string[] texts = ["12", "abc", "7"];

foreach (string text in texts)
{
    // TODO: await DoubleAsync(text) の結果を "12 -> 24" の形で表示する。
    //       FormatException が起きたら "変換できません: abc" の形で表示する
}

async Task<int> DoubleAsync(string text)
{
    await Task.Delay(10);
    return int.Parse(text) * 2;
}
