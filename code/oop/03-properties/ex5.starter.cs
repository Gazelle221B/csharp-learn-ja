Hero luna = new Hero { Name = "ルナ" };
luna.Gain(4);
luna.Show();
luna.Gain(6);       // ちょうど 10 になる
luna.Show();
luna.Gain(25);      // 1 回で 2 つ上がる
luna.Show();

Hero sora = new Hero { Name = "ソラ" };
sora.Gain(9);
sora.Show();

class Hero
{
    public required string Name { get; init; }
    public int Level { get; private set; } = 1;
    public int Exp { get; private set; }

    public void Gain(int amount)
    {
        Exp += amount;
        // TODO: 経験値が 10 たまるごとに、10 を使って Level を 1 上げる
    }

    public void Show()
    {
        Console.WriteLine($"{Name}: Lv{Level} 経験値 {Exp}");
    }
}
