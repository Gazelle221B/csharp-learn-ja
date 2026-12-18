Garden rose = new Garden("バラ園", 4, 5);
Garden herb = new Garden("ハーブ園", 3, 8);
Garden tulip = new Garden("チューリップ園", 6, 4);
Garden moss = new Garden("こけ庭", 10, 1);

Console.WriteLine(Garden.Larger(rose, herb).Name);
Console.WriteLine(Garden.Larger(herb, tulip).Name);     // 同じ広さ
Console.WriteLine(Garden.Larger(tulip, herb).Name);     // 同じ広さ
Console.WriteLine(Garden.Larger(moss, rose).Name);
Console.WriteLine(Garden.Larger(rose, moss).Name);

class Garden
{
    public string Name;
    public int Width;
    public int Depth;

    public Garden(string name, int width, int depth)
    {
        Name = name;
        Width = width;
        Depth = depth;
    }

    public int Area()
    {
        return Width * Depth;
    }

    public static Garden Larger(Garden x, Garden y)
    {
        // TODO: 広いほうの庭を返す。同じ広さなら x を返す
        return x;
    }
}
