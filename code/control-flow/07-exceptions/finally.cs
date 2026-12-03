// finally は、例外の有無にかかわらず最後に必ず実行される(後片付けに使う)。
Console.WriteLine(Run(false));
Console.WriteLine(Run(true));

string Run(bool fail)
{
    try
    {
        Console.WriteLine("  try: 開始");
        if (fail)
        {
            throw new InvalidOperationException("失敗しました");
        }
        Console.WriteLine("  try: 最後まで到達");
        return "成功";
    }
    catch (InvalidOperationException ex)
    {
        Console.WriteLine($"  catch: {ex.Message}");
        return "失敗";
    }
    finally
    {
        // return で関数を抜けるときでも実行される。
        Console.WriteLine("  finally: 後片付け");
    }
}
