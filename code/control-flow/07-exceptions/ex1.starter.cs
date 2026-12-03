string[] inputs = { "25", "abc", "7" };
int total = 0;

foreach (string text in inputs)
{
    // TODO: try / catch を使って text を int.Parse で読み取り、total に足す
    //   読み取れなかったときは「abc は無視しました」の形で 1 行表示する
}

Console.WriteLine($"合計: {total}");
