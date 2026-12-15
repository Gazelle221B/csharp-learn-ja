(int Id, int Sec, int? Ms)[] rows = [(11, 60, 61000), (12, 90, null)];
foreach (var b in rows)
{
    // TODO: 既に入った値を残し、空欄の場合だけ秒から補う
    int ms = 0;
    Console.WriteLine($"{b.Id} {ms}");
}
