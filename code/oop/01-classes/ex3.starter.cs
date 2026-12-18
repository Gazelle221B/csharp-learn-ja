Score first = new Score();
first.Value = 10;

Score second = first;   // 参照のコピー
second.Value = 99;

Console.WriteLine(first);
Console.WriteLine(second);

// TODO 1: third が別のオブジェクトを指すように、次の行を書き換える
Score third = first;
third.Value = 20;
Console.WriteLine(first);
Console.WriteLine(third);

class Score
{
    public int Value;

    // TODO 2: 「Score(値)」の形で返すように ToString を上書きする
}
