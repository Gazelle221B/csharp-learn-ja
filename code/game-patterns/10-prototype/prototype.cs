// 公園に雪だるまを置くエディタです。棚に見本(プロトタイプ)を並べておき、
// 置くときは見本を with で写して、違う所(位置や段の数)だけを変えます。
Dictionary<string, Snowman> shelf = new Dictionary<string, Snowman>();
shelf["ちび"] = new Snowman("ちび", 1, 0);
shelf["のっぽ"] = new Snowman("のっぽ", 3, 0);

List<Snowman> park = new List<Snowman>();
park.Add(shelf["ちび"] with { X = 1 });
park.Add(shelf["ちび"] with { X = 4 });
park.Add(shelf["のっぽ"] with { X = 6 });
park.Add(shelf["ちび"] with { X = 8, Size = 2 }); // 写してから、段の数も変える

Console.WriteLine($"公園: {Draw(park)}");
foreach (Snowman snowman in park)
{
    Console.WriteLine($"  {snowman.Name} 位置 {snowman.X} {snowman.Size} 段");
}
Console.WriteLine($"棚の ちび は変わらない: 位置 {shelf["ちび"].X} {shelf["ちび"].Size} 段");

// 10 マスの公園に、雪だるまの段の数を描きます。
string Draw(List<Snowman> park)
{
    string line = "";
    for (int x = 0; x < 10; x++)
    {
        string cell = ".";
        foreach (Snowman snowman in park)
        {
            if (snowman.X == x) cell = snowman.Size.ToString();
        }
        line += cell;
    }
    return line;
}

record Snowman(string Name, int Size, int X);
