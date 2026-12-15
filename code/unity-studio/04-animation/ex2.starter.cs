string[] any = ["非常停止"];      // Any State から出る矢印
string[] current = ["会釈"];      // 元の状態から出る矢印
string[] next = ["止まる"];       // 行き先の状態から出る矢印

foreach (string source in new[]
{
    "None", "Current State", "Next State",
    "Current State then Next State", "Next State then Current State",
})
{
    List<string> order = [];
    // TODO: None は空のまま。それ以外は any から始め、調べる順に足す
    Console.WriteLine(source);
    Console.WriteLine(order.Count == 0 ? "  なし" : $"  {string.Join(" → ", order)}");
}
