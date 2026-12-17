var tickets = new[]
{
    new Ticket(3, false),
    new Ticket(5, true),
    new Ticket(6, false),
    new Ticket(30, true),
    new Ticket(30, false),
    new Ticket(64, false),
    new Ticket(65, false),
    new Ticket(70, true),
    new Ticket(80, false),
};

foreach (var t in tickets)
{
    Console.WriteLine($"{t.Age} 歳(学生: {t.IsStudent}) => {Price(t)} 円");
}

// TODO: プロパティパターンで料金を決める(上から順に判定)
//       6 歳未満は 0、学生は 500、65 歳以上は 700、それ以外は 1000
int Price(Ticket t)
{
    return 0;
}

record Ticket(int Age, bool IsStudent);
