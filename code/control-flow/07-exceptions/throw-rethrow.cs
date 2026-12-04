// throw: 自分で例外を発生させる。引数が不正なときなどに使う。
try
{
    Console.WriteLine(Divide(10, 2));
    Console.WriteLine(Divide(1, 0));
}
catch (ArgumentException ex)
{
    Console.WriteLine($"呼び出しが不正です: {ex.Message}");
}

// 再スロー: いったん catch でログなどを残し、同じ例外を呼び出し元へ伝える。
try
{
    Process();
}
catch (InvalidOperationException ex)
{
    Console.WriteLine($"呼び出し元で受け取りました: {ex.Message}");
}

int Divide(int a, int b)
{
    if (b == 0)
    {
        throw new ArgumentException("除数に 0 は指定できません");
    }
    return a / b;
}

void Process()
{
    try
    {
        throw new InvalidOperationException("処理中に問題が起きました");
    }
    catch (InvalidOperationException)
    {
        Console.WriteLine("Process: ログを残してから再スローします");
        throw; // 「throw;」だけを書くと、元の例外をそのまま投げ直す
    }
}
