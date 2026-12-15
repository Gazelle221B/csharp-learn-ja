int latest = 2;
string screen = "取得中";
var replies = new[] { (Id: 2, Day: "日曜"), (Id: 1, Day: "土曜") };
foreach (var reply in replies)
{
    if (reply.Id == latest) screen = reply.Day;
    Console.WriteLine($"到着{reply.Id} 表示は{screen}");
}
