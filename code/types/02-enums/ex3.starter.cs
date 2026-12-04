string[] inputs = ["High", "low", "Urgent", "Normal"];

foreach (string text in inputs)
{
    // TODO: 大文字・小文字を区別せずに Priority へ変換する。
    //       成功したら「<入力> -> <名前>(<数値>)」、失敗したら「<入力> -> 不明」と表示する。
}

enum Priority
{
    Low = 1,
    Normal = 5,
    High = 10,
}
