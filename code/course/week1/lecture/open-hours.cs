int hour = 16;
if (IsReceptionOpen(hour))
{
    Console.WriteLine("受付中");
}
else
{
    Console.WriteLine("受付時間外");
}

bool IsReceptionOpen(int hour)
{
    return hour >= 10 && hour < 16;
}
