var scores = new List<Score>
{
    new Score { Name = "Aki", Value = 40 },
    new Score { Name = "Ben", Value = 65 },
    new Score { Name = "Chika", Value = 80 },
};

AddPoint(scores, 0, 5);
AddPoint(scores, 2, 30);
AddPoint(scores, 0, 8);
AddPoint(scores, 1, 12);

foreach (Score score in scores)
{
    Console.WriteLine($"{score.Name}: {score.Value}");
}

void AddPoint(List<Score> list, int index, int point)
{
    Score score = list[index];   // 要素のコピーが入る
    score.Value += point;
    list[index] = score;         // 直したコピーを書き戻す
}

struct Score
{
    public string Name;
    public int Value;
}
