// 1 つの動作だけの命令なら、クラスを作らずにラムダ式で書けます。
// Action<Garden> は「花壇を 1 つ受け取って、何も返さない」処理を入れる型です。
Garden garden = new Garden();
Dictionary<char, Action<Garden>> keys = new Dictionary<char, Action<Garden>>();
keys['a'] = g => g.Move(-1);
keys['d'] = g => g.Move(1);
keys['r'] = g => g.Plant('r');
keys['y'] = g => g.Plant('y');

foreach (char key in "drdy")
{
    keys[key](garden);
    Console.WriteLine($"{key} → {garden.Draw()}");
}

class Garden
{
    public char[] Plots { get; } = new char[] { '.', '.', '.', '.', '.', '.' };
    public int Position { get; set; }

    public void Move(int step) => Position = Math.Clamp(Position + step, 0, Plots.Length - 1);
    public void Plant(char flower) => Plots[Position] = flower;

    public string Draw()
    {
        string line = "";
        for (int i = 0; i < Plots.Length; i++)
        {
            line += i == Position ? $"[{Plots[i]}]" : Plots[i].ToString();
        }
        return line;
    }
}
