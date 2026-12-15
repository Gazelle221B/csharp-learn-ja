(int Id, int Sec, int? Ms)[] rows =
[
    (11, 60, 60000), (12, 90, null), (13, 90, 90000), (14, 45, 45000)
];
foreach (var row in rows)
{
    var cup = ReadCup(row);
    Console.WriteLine($"{cup.Id} {cup.Seconds}");
}

static Cup ReadCup((int Id, int Sec, int? Ms) row)
    => new Cup(row.Id, row.Ms / 1000 ?? row.Sec);

record Cup(int Id, int Seconds);
