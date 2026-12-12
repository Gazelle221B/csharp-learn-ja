// 棚の見本を写して、公園に 3 つ置きます。
Dictionary<string, Snowman> shelf = new Dictionary<string, Snowman>();
shelf["ちび"] = new Snowman("ちび", 1, 0);
shelf["のっぽ"] = new Snowman("のっぽ", 3, 0);

List<Snowman> park = new List<Snowman>();
park.Add(shelf["ちび"] with { X = 0 });
park.Add(shelf["のっぽ"] with { X = 3 });
park.Add(shelf["ちび"] with { X = 7, Size = 2 });

Console.WriteLine($"公園: {Draw(park)}");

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
