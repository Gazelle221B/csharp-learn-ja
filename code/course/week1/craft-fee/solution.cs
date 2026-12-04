string course = (Console.ReadLine() ?? "").Trim();
int visits = int.Parse(Console.ReadLine() ?? "-1");
string coupon = (Console.ReadLine() ?? "").Trim();
if ((course != "紙" && course != "布") || visits < 0 ||
    (coupon != "あり" && coupon != "なし"))
{
    Console.WriteLine("入力を確認");
}
else
{
    int fee = course switch
    {
        "紙" => 500,
        "布" => 800,
        _ => 0
    };
    if (coupon == "あり")
    {
        fee = 0;
    }
    else if (visits >= 5)
    {
        fee = fee - 200;
    }
    Console.WriteLine($"参加費 {fee} 円");
}
