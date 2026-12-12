namespace CSharpLearn.GamePatterns.Command
{
    // 花壇への命令です。する(Execute)と、取り消す(Undo)の 2 つを持ちます。
    public interface IGardenCommand
    {
        string Name { get; }
        void Execute(GardenBed garden);
        void Undo(GardenBed garden);
    }

    public sealed class MoveCommand : IGardenCommand
    {
        readonly int step;
        int before; // 動く前の位置

        public MoveCommand(int step) => this.step = step;
        public string Name => step < 0 ? "左へ 1 つ" : "右へ 1 つ";

        public void Execute(GardenBed garden)
        {
            before = garden.Position;
            garden.Move(step);
        }

        public void Undo(GardenBed garden) => garden.Position = before;
    }

    public sealed class PlantCommand : IGardenCommand
    {
        readonly char flower;
        int plot;    // 植えた区画
        char before; // 植える前にあった物

        public PlantCommand(char flower) => this.flower = flower;
        public string Name => $"{flower} を植える";

        public void Execute(GardenBed garden)
        {
            plot = garden.Position;
            before = garden.Plots[plot];
            garden.Plant(flower);
        }

        public void Undo(GardenBed garden) => garden.Plots[plot] = before;
    }
}
