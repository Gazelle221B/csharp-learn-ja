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

int Price(Ticket t) => t switch
{
    { Age: < 6 } => 0,
    { IsStudent: true } => 500,
    { Age: >= 65 } => 700,
    _ => 1000,
};

record Ticket(int Age, bool IsStudent);
