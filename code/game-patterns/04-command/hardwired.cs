// 押されたキーを見て、その場で花壇の動作を呼びます。
// どのキーで何をするかが、switch の中に固く書き込まれています。
Garden garden = new Garden();

Console.WriteLine("1 人目(a・d・r・y で遊ぶ)");
Play(garden, "drdy");

Console.WriteLine("2 人目(j・l・u・i で遊びたい)");
Play(garden, "lu");

void Play(Garden garden, string input)
{
    foreach (char key in input)
    {
        switch (key)
        {
            case 'a': garden.Move(-1); break;
            case 'd': garden.Move(1); break;
            case 'r': garden.Plant('r'); break;
            case 'y': garden.Plant('y'); break;
            default:
                Console.WriteLine($"  {key} → 割り当てがない");
                continue;
        }
        Console.WriteLine($"  {key} → {garden.Draw()}");
    }
}

// 6 つの区画が並んだ花壇です。[ ] が庭師のいる区画です。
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
