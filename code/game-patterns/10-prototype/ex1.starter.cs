// 棚の見本を写して、公園に 3 つ置きます。TODO を書いてください。
Dictionary<string, Snowman> shelf = new Dictionary<string, Snowman>();
shelf["ちび"] = new Snowman("ちび", 1, 0);
shelf["のっぽ"] = new Snowman("のっぽ", 3, 0);

List<Snowman> park = new List<Snowman>();
park.Add(shelf["ちび"] with { X = 0 });
// TODO: 棚の のっぽ を写して、位置 3 に置く
// TODO: 棚の ちび を写して、位置 7 に、段の数を 2 にして置く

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
