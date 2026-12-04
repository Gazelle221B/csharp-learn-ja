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
    return state switch
    {
        LoanState.Shelf => "貸出できます",
        LoanState.Loaned => "貸出中です",
        LoanState.Repair => "点検中です",
        _ => "入力エラー"
    };
}

enum LoanState { Shelf, Loaned, Repair }
