var tickets = new[]
{
    new Ticket(5, false),
    new Ticket(30, false),
    new Ticket(70, false),
    new Ticket(30, true),
};

foreach (var t in tickets)
{
    Console.WriteLine($"{t.Age} 歳(学生: {t.IsStudent}) => {Price(t)} 円");
}

// TODO: プロパティパターンで料金を決める(上から順に判定)
//       Age が 6 未満 => 0、IsStudent が true => 500、Age が 65 以上 => 700、それ以外 => 1000
int Price(Ticket t)
{
    return 0;
}

record Ticket(int Age, bool IsStudent);
