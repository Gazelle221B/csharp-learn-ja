LoanItem[] items =
{
    new LoanItem("紙芝居", LoanState.Shelf),
    new LoanItem("輪投げ", LoanState.Loaned),
    new LoanItem("けん玉", LoanState.Repair)
};

foreach (LoanItem item in items)
{
    string label = item.State switch
    {
        LoanState.Shelf => "貸出できます",
        LoanState.Loaned => "貸出中です",
        LoanState.Repair => "点検中です",
        _ => "状態を確認してください"
    };
    Console.WriteLine($"{item.Name}: {label}");
}

enum LoanState { Shelf, Loaned, Repair }
record LoanItem(string Name, LoanState State);
