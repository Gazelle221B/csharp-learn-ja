// 魚の Swim を書き、種類の速さだけ右へ進めます。幅 10 の水槽の右端を越えたら、左端に戻ります。TODO を書いてください。
FishKind medaka = new FishKind('m', 2);
FishKind shrimp = new FishKind('e', 3);
Fish[] fishes = { new Fish(medaka, 1), new Fish(shrimp, 2), new Fish(medaka, 6) };

for (int frame = 1; frame <= 3; frame++)
{
    foreach (Fish fish in fishes) fish.Swim(10);
    Console.WriteLine($"{frame}: {Draw(fishes, 10)}");
}

string Draw(Fish[] fishes, int width)
{
    char[] line = new string('.', width).ToCharArray();
    foreach (Fish fish in fishes) line[fish.X] = fish.Kind.Mark;
    return new string(line);
}

class FishKind
{
    public FishKind(char mark, int speed)
    {
        Mark = mark;
        Speed = speed;
    }

    public char Mark { get; }
    public int Speed { get; }
}

class Fish
{
    public Fish(FishKind kind, int x)
    {
        Kind = kind;
        X = x;
    }

    public FishKind Kind { get; }
    public int X { get; private set; }

    public void Swim(int width)
    {
        // TODO: X を Kind.Speed だけ増やし、width で割った余りにする
    }
}
