int hour = int.Parse(Console.ReadLine() ?? "-1");
string reservation = (Console.ReadLine() ?? "").Trim();
if (hour < 0 || hour > 23 ||
    (reservation != "あり" && reservation != "なし"))
{
    Console.WriteLine("入力を確認");
}
else if (CanEnter(hour, reservation == "あり"))
{
    Console.WriteLine("屋上へどうぞ");
}
else
{
    Console.WriteLine("受付できません");
}

bool CanEnter(int hour, bool hasReservation)
{
    // TODO: 時間内で、予約があるかどうかの答えを返してください。
    return false;
}
