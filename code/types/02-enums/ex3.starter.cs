string[] inputs = ["High", "low", "nORMAL", "Urgent", "5", "7", "0", "99"];

foreach (string text in inputs)
{
    // TODO: 大文字・小文字を区別せずに Priority へ変換する。
    //       変換できて、定義にもある値なら「<入力> -> <名前>(<数値>)」、
    //       そうでなければ「<入力> -> 不明」と表示する。
}

enum Priority
{
    Low = 1,
    Normal = 5,
    High = 10,
}
