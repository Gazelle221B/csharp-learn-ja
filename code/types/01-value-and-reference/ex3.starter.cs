Report(7);
Report(-4);
Report(0);

void Report(int n)
{
    if (TrySign(n, out string label))
    {
        Console.WriteLine($"{n}: {label}");
    }
    else
    {
        Console.WriteLine($"{n}: 判定なし");
    }
}

// TODO: n が正なら "正"、負なら "負" を label に入れて true を返す。
//       0 のときは label に "" を入れて false を返す。
bool TrySign(int n, out string label)
{
    label = "";
    return false;
}
