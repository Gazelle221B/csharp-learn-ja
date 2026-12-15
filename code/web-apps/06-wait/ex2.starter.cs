int latest = 3;
string screen = "取得中";
var replies = new[] { (Id: 2, Text: "失敗"), (Id: 3, Text: "2種類"),
    (Id: 1, Text: "商品なし") };
foreach (var reply in replies)
{
    // TODO: 今待っている番号の結果だけを画面に反映する
    Console.WriteLine(screen);
}
