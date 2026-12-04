int people = 5;
int fee = WorkshopFee(people);
Console.WriteLine($"参加費: {fee} 円");
Check("5 人の計算", 900, WorkshopFee(5));

int WorkshopFee(int people)
{
    int fee = people * 200;
    return people >= 5 ? fee - 100 : fee;
}

void Check(string name, int expected, int actual)
{
    Console.WriteLine(expected == actual ? $"OK {name}" : $"NG {name}");
}
