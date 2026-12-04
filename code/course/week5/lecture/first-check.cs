int expected = 600;
int actual = WorkshopFee(3);
Console.WriteLine(expected == actual ? "OK" : "NG");

int WorkshopFee(int people)
{
    return people * 200;
}
