// 水槽に魚を 100 匹入れます。魚 1 匹ずつに、自分の絵を作って持たせます。
// メダカは 80 匹とも同じ絵ですが、80 枚作ることになります。
string medaka = "......<o>......";
string goldfish = "..__.<(o)>..~~.";

List<Fish> tank = new List<Fish>();
for (int i = 0; i < 80; i++) tank.Add(new Fish("メダカ", medaka, 2, i % 12));
for (int i = 0; i < 20; i++) tank.Add(new Fish("金魚", goldfish, 1, i % 12));

int letters = 0;
foreach (Fish fish in tank) letters += fish.Picture.Dots.Length;

Console.WriteLine($"魚 {tank.Count} 匹(メダカ 80・金魚 20)");
Console.WriteLine($"作った絵: {Picture.Made} 枚");
Console.WriteLine($"絵の文字の合計: {letters}");
Console.WriteLine($"1 匹目と 2 匹目のメダカは同じ絵を指す: {tank[0].Picture == tank[1].Picture}");

// 絵。作るたびに Made を 1 増やして、何枚作ったかを数えます。
class Picture
{
    public static int Made;

    public Picture(string rows)
    {
        Made++;
        Dots = rows.ToCharArray(); // 5 文字 × 3 行 = 15 文字
    }

    public char[] Dots { get; }
}

class Fish
{
    public Fish(string name, string rows, int speed, int x)
    {
        Name = name;
        Picture = new Picture(rows); // 魚ごとに新しい絵を作る
        Speed = speed;
        X = x;
    }

    public string Name { get; }
    public Picture Picture { get; }
    public int Speed { get; }
    public int X { get; set; }
}
