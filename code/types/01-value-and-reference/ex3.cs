foreach (int n in new[] { 7, 0, -4, 1, -1 })
{
    bool ok = TrySign(n, out string label);
    Console.WriteLine($"{n}: {ok} [{label}]");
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
