(int Id, int Sec, int? Ms)[] rows = [(11, 60, 61000), (12, 90, null)];
foreach (var b in rows)
{
    int ms = b.Ms ?? b.Sec * 1000;
    Console.WriteLine($"{b.Id} {ms}");
}
