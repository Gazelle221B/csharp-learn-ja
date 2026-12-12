// 遊んでいる間に出た命令を、何フレーム目に出たかと一緒に記録します。
// 新しい花壇で、記録した命令を同じフレームに出し直すと、同じ花壇ができます。
Dictionary<char, ICommand> keys = new Dictionary<char, ICommand>();
keys['a'] = new MoveCommand(-1);
keys['d'] = new MoveCommand(1);
keys['r'] = new PlantCommand('r');
keys['y'] = new PlantCommand('y');

// 遊ぶ: 押されたフレームだけ命令が出ます(. は何も押していないフレーム)。
Garden played = new Garden();
List<(int Frame, ICommand Command)> record = new List<(int Frame, ICommand Command)>();
string input = "r.d.y..dr";
for (int frame = 1; frame <= input.Length; frame++)
{
    if (keys.TryGetValue(input[frame - 1], out ICommand? command))
    {
        command.Execute(played);
        record.Add((frame, command));
    }
}
Console.WriteLine($"遊んだ花壇:   {played.Draw()}(命令 {record.Count} 個を記録)");

// 再生する: キーは見ずに、記録だけを見て同じフレームに命令を出します。
Garden replayed = new Garden();
int next = 0;
for (int frame = 1; frame <= input.Length; frame++)
{
    while (next < record.Count && record[next].Frame == frame)
    {
        record[next].Command.Execute(replayed);
        Console.WriteLine($"  {frame} フレーム目 → {replayed.Draw()}");
        next++;
    }
}
Console.WriteLine($"再生した花壇: {replayed.Draw()}");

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
