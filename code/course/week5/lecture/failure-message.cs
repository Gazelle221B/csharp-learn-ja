// 失敗の表示を読むため、5 人の期待値をわざと違える例です。
Check("5 人", 1000, WorkshopFee(5));
Check("6 人", 1100, WorkshopFee(6));

int WorkshopFee(int people)
{
    int fee = people * 200;
    return people >= 5 ? fee - 100 : fee;
}

void Check(string name, int expected, int actual)
{
    Console.WriteLine(expected == actual
        ? $"OK {name}"
        : $"NG {name} 期待={expected} 実際={actual}");
}
