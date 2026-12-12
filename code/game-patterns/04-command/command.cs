// したいことを 1 つずつオブジェクト(命令)にして、キーとの対応を辞書に入れます。
// 割り当てを変えるときは、辞書を書き換えるだけで、Play は変わりません。
Garden garden = new Garden();
Dictionary<char, ICommand> keys = new Dictionary<char, ICommand>();
keys['a'] = new MoveCommand(-1);
keys['d'] = new MoveCommand(1);
keys['r'] = new PlantCommand('r');
keys['y'] = new PlantCommand('y');

Console.WriteLine("1 人目(a・d・r・y で遊ぶ)");
Play(garden, keys, "drdy");

// 2 人目のために、同じ命令を別のキーへ付け替えます。
Rebind(keys, 'a', 'j');
Rebind(keys, 'd', 'l');
Rebind(keys, 'r', 'u');
Rebind(keys, 'y', 'i');
Console.WriteLine("2 人目(j・l・u・i で遊ぶ)");
Play(garden, keys, "lu");

void Rebind(Dictionary<char, ICommand> keys, char from, char to)
{
    keys[to] = keys[from];
    keys.Remove(from);
}

void Play(Garden garden, Dictionary<char, ICommand> keys, string input)
{
    foreach (char key in input)
    {
        if (keys.TryGetValue(key, out ICommand? command))
        {
            command.Execute(garden);
            Console.WriteLine($"  {key} → {garden.Draw()}");
        }
        else
        {
            Console.WriteLine($"  {key} → 割り当てがない");
        }
    }
}

// 命令は「どの花壇に対してするか」を受け取って、1 つの動作をします。
interface ICommand
{
    void Execute(Garden garden);
}

class MoveCommand : ICommand
{
    readonly int step;
    public MoveCommand(int step) => this.step = step;
    public void Execute(Garden garden) => garden.Move(step);
}

class PlantCommand : ICommand
{
    readonly char flower;
    public PlantCommand(char flower) => this.flower = flower;
    public void Execute(Garden garden) => garden.Plant(flower);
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
