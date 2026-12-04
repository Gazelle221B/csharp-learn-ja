int moisture = int.Parse(Console.ReadLine() ?? "-1");
if (moisture < 0 || moisture > 100)
{
    Console.WriteLine("測定し直してください");
}
else if (moisture < 30)
{
    Console.WriteLine("水をあげましょう");
}
else if (moisture < 70)
{
    Console.WriteLine("ちょうどよいです");
}
else
{
    Console.WriteLine("水やりはお休み");
}
