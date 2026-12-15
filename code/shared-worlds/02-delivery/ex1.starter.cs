string[] seats = { "東", "西", "北" };
foreach (string self in seats)
{
    var others = new List<string>();
    foreach (string seat in seats)
    {
        // TODO: 送り手以外を入室順に追加する
    }
    Console.WriteLine($"{self}から {string.Join("・", others)}へ");
}
