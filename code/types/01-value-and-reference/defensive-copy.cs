StepCounter counter = new() { Steps = 100 };

ShowInside(in counter);
Console.WriteLine($"戻った後: {counter.Steps} 歩");

counter.AddStep();   // in を通さずに呼ぶと、元の値が増える
Console.WriteLine($"直接呼んだ後: {counter.Steps} 歩");

void ShowInside(in StepCounter c)
{
    // 呼ぶたびに隠れたコピーが作られ、そのコピーだけが増える
    Console.WriteLine($"AddStep 1 回目: {c.AddStep()} 歩");
    Console.WriteLine($"AddStep 2 回目: {c.AddStep()} 歩");

    // readonly のメソッドは、コピーを作らず元の値を読む
    Console.WriteLine($"Describe: {c.Describe()}");
}

struct StepCounter
{
    public int Steps;

    public int AddStep()
    {
        Steps++;
        return Steps;
    }

    public readonly string Describe() => $"{Steps} 歩";
}
