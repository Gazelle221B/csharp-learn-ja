Score first = new Score();
first.Value = 10;

Score second = first;   // 参照のコピー
second.Value = 99;

Console.WriteLine(first);
Console.WriteLine(second);

Score third = new Score();
third.Value = 20;
Console.WriteLine(first);
Console.WriteLine(third);

class Score
{
    public int Value;

    public override string ToString()
    {
        return $"Score({Value})";
    }
}
