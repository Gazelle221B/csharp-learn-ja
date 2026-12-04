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

bool TrySign(int n, out string label)
{
    if (n > 0)
    {
        label = "正";
        return true;
    }
    if (n < 0)
    {
        label = "負";
        return true;
    }
    label = "";
    return false;
}
