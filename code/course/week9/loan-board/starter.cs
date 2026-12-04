string name = (Console.ReadLine() ?? "").Trim();
string stateText = Console.ReadLine() ?? "";

if (name.Length == 0
    || (stateText != "Shelf" && stateText != "Loaned" && stateText != "Repair"))
{
    Console.WriteLine("入力エラー");
    return;
}

LoanState state = Enum.Parse<LoanState>(stateText);
Console.WriteLine($"{name}: {GetLabel(state)}");

static string GetLabel(LoanState state)
{
    // TODO: 状態ごとの日本語の案内を返してください。
    return "未設定";
}

enum LoanState { Shelf, Loaned, Repair }
