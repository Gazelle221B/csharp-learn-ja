// p で今の区画の花を抜く命令 PullCommand を、取り消せるように書きます。
Garden garden = new Garden();
Stack<ICommand> done = new Stack<ICommand>();

foreach (char key in "rdypz")
{
    if (key == 'z' && done.Count > 0)
    {
        done.Pop().Undo(garden);
    }
    else if (Make(key) is ICommand command)
    {
        command.Execute(garden);
        done.Push(command);
    }
    Console.WriteLine($"{key} → {garden.Draw()}");
}

ICommand? Make(char key) => key switch
{
    'd' => new MoveCommand(1),
    'r' => new PlantCommand('r'),
    'y' => new PlantCommand('y'),
    'p' => new PullCommand(),
    _ => null,
};

interface ICommand
{
    void Execute(Garden garden);
    void Undo(Garden garden);
}

class PullCommand : ICommand
{
    int plot;    // 抜いた区画
    char before; // 抜く前にあった花

    public void Execute(Garden garden)
    {
        plot = garden.Position;
        before = garden.Plots[plot];
        garden.Plots[plot] = '.';
    }

    public void Undo(Garden garden) => garden.Plots[plot] = before;
}

class MoveCommand : ICommand
{
    readonly int step;
    int before;

    public MoveCommand(int step) => this.step = step;

    public void Execute(Garden garden)
    {
        before = garden.Position;
        garden.Move(step);
    }

    public void Undo(Garden garden) => garden.Position = before;
}

class PlantCommand : ICommand
{
    readonly char flower;
    int plot;
    char before;

    public PlantCommand(char flower) => this.flower = flower;

    public void Execute(Garden garden)
    {
        plot = garden.Position;
        before = garden.Plots[plot];
        garden.Plant(flower);
    }

    public void Undo(Garden garden) => garden.Plots[plot] = before;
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
