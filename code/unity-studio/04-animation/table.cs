// 矢印 1 本を 1 行にする。「手を振る」から出る矢印はまだない
var arrows = new List<Arrow>
{
    new("待機", "歩く", "移動"),
    new("待機", "呼ぶ", "手を振る"),
    new("移動", "止まる", "待機"),
};

string now = "待機";
foreach (string sign in new[] { "歩く", "呼ぶ", "止まる", "呼ぶ", "歩く" })
{
    Arrow? arrow = arrows.Find(a => a.From == now && a.Sign == sign);
    string next = arrow?.To ?? now;
    string memo = arrow is null ? "(矢印なし)" : "";
    Console.WriteLine($"{now} に {sign} → {next}{memo}");
    now = next;
}

record Arrow(string From, string Sign, string To);
