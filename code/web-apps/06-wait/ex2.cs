int latest = 3;
string screen = "取得中";
var replies = new[] { (Id: 2, Text: "失敗"), (Id: 3, Text: "2種類"),
    (Id: 1, Text: "商品なし") };
foreach (var reply in replies)
{
    if (reply.Id == latest) screen = reply.Text;
    Console.WriteLine(screen);
}
