Check("0 杯", 0, TeaPrice(0));
Check("4 杯", 720, TeaPrice(4));
Check("5 杯", 800, TeaPrice(5));

if (!int.TryParse(Console.ReadLine(), out int cups) || cups < 0 || cups > 100)
{
    Console.WriteLine("入力エラー");
    return;
}
Console.WriteLine($"代金: {TeaPrice(cups)} 円");

int TeaPrice(int cups)
{
    int price = cups * 180;
    return cups >= 5 ? price - 100 : price;
}

void Check(string name, int expected, int actual)
{
    Console.WriteLine(expected == actual ? $"OK {name}" : $"NG {name}");
}
