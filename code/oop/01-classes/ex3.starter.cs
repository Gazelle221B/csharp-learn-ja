Score first = new Score();
first.Value = 10;

Score second = first;   // 参照のコピー
second.Value = 99;

Console.WriteLine(first);
Console.WriteLine(second);

// TODO: first が 99 のまま残るように、次の行を書き換える
//       (third に新しい Score インスタンスを入れる)
Score third = first;
third.Value = 20;
Console.WriteLine(first);
Console.WriteLine(third);

class Score
{
    public int Value;

    // TODO: "Score(値)" の形で返すように ToString を上書きする
}
