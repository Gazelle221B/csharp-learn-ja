// 人はキーで、ロボットは自分で考えて、同じ種類の命令を出します。
// 命令は「どの花壇に対してするか」を受け取るので、どちらの花壇にも使えます。
Garden mine = new Garden();
Garden robots = new Garden();
Dictionary<char, ICommand> keys = new Dictionary<char, ICommand>();
keys['a'] = new MoveCommand(-1);
keys['d'] = new MoveCommand(1);
keys['r'] = new PlantCommand('r');
Robot robot = new Robot();

string input = "ddrar";
for (int frame = 0; frame < input.Length; frame++)
{
    ICommand fromKey = keys[input[frame]];
    ICommand fromRobot = robot.Think(robots);
    fromKey.Execute(mine);
    fromRobot.Execute(robots);
    Console.WriteLine($"{frame + 1} フレーム目 人 {mine.Draw()}  ロボット {robots.Draw()}");
}

// ロボットは、今いる区画が空いていれば植え、植わっていれば右へ進む命令を出します。
class Robot
{
    readonly ICommand right = new MoveCommand(1);
    readonly ICommand plant = new PlantCommand('y');

    public ICommand Think(Garden garden) => garden.Plots[garden.Position] == '.' ? plant : right;
}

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
