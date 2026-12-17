string[] inputs = ["12", "abc", "0", "-5", "", "30", "0", "0"];

int sum = 0;
int failed = 0;
foreach (string text in inputs)
{
    int? value = ParseOrNull(text);
    Console.WriteLine($"[{text}] → [{value}]");
    // TODO 1: value が null でなければ sum に足し、null なら failed を 1 増やす
}

Console.WriteLine($"合計: {sum}, 失敗: {failed}");

// TODO 2: 変換できれば数値、できなければ null を返す
int? ParseOrNull(string text)
{
    return null;
}
