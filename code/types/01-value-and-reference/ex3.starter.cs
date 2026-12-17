foreach (int n in new[] { 7, 0, -4, 1, -1 })
{
    bool ok = TrySign(n, out string label);
    Console.WriteLine($"{n}: {ok} [{label}] null か: {label is null}");
}

// TODO: n が正なら "正"、負なら "負" を label に入れて true を返す。
//       0 のときは label に "" を入れて false を返す。
bool TrySign(int n, out string label)
{
    label = "未設定";
    return false;
}
