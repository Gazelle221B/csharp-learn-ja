string color = (Console.ReadLine() ?? "").Trim();
string seat = color switch
{
    "青" => "空の席",
    "緑" => "森の席",
    "黄" => "ひだまりの席",
    _ => "受付で相談"
};
Console.WriteLine(seat);
