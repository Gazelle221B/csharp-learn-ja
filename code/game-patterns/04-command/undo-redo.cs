// 命令に「取り消す」方法も持たせ、した命令を山(Stack)に積んでおきます。
// z で取り消し、x でやり直します。新しい命令をすると、やり直しの山は空にします。
Garden garden = new Garden();
Stack<ICommand> done = new Stack<ICommand>();
Stack<ICommand> undone = new Stack<ICommand>();

foreach (char key in "rdyazzxrz")
{
    if (key == 'z' && done.Count > 0)
    {
        ICommand command = done.Pop();
        command.Undo(garden);
        undone.Push(command);
    }
    else if (key == 'x' && undone.Count > 0)
    {
        ICommand command = undone.Pop();
        command.Execute(garden);
        done.Push(command);
    }
    else if (Make(key) is ICommand command)
    {
        command.Execute(garden);
        done.Push(command);
        undone.Clear();
    }
    Console.WriteLine($"{key} → {garden.Draw()}  した {done.Count} 個、取り消した {undone.Count} 個");
}

// 押されるたびに、新しい命令を作ります。命令ごとに「する前の様子」を覚えるためです。
ICommand? Make(char key) => key switch
{
    'a' => new MoveCommand(-1),
    'd' => new MoveCommand(1),
    'r' => new PlantCommand('r'),
    'y' => new PlantCommand('y'),
    _ => null,
};

interface ICommand
{
    void Execute(Garden garden);
    void Undo(Garden garden);
}

class MoveCommand : ICommand
{
    readonly int step;
    int before; // 動く前の位置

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
    int plot;    // 植えた区画
    char before; // 植える前にあった物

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
