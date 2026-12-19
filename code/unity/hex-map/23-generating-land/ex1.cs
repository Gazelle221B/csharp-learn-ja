foreach (var (count, percent) in new[]
    { (1200, 50), (1200, 35), (8, 60), (7, 30), (8, 5), (8, 95) })
    Print($"{count}個の{percent}% 枠{LandMaker.GetBudget(count, percent)}");

LandMaker maker = new LandMaker(-2, -1, 1, 2, 3, 8, 4, 7, 6);
Show("はじめ");
int budget = 5;
Raise(1);
Raise(2);
Sink(2);
Sink(1);
Raise(1);
budget = 1;
Raise(2);
// 枠が残っていない
Raise(2);
maker = new LandMaker(1, 0, -1, -2, 2, 3, 4, 5);
budget = 3;
Sink(2);
Sink(1);

void Raise(int rise)
{
    int before = budget;
    budget = maker.Raise(rise, budget);
    Show($"{rise} 上げる 枠{before} から {budget}");
}

void Sink(int sink)
{
    int before = budget;
    budget = maker.Sink(sink, budget);
    Show($"{sink} 下げる 枠{before} から {budget}");
}

void Show(string name)
{
    Console.WriteLine($"[{name}]");
    string elevations = "標高", terrain = "模様";
    foreach (int elevation in maker.Elevations)
    {
        elevations += FormattableString.Invariant($" {elevation}");
        terrain += " " + LandMaker.GetTerrain(elevation);
    }
    Console.WriteLine(elevations);
    Console.WriteLine(terrain);
    Console.WriteLine($"動いた数 {maker.Moved}");
}

// 小数点や負の符号が、環境で変わらないように表示する
static void Print(FormattableString text) =>
    Console.WriteLine(FormattableString.Invariant(text));

// 一つの塊に入るセルを、左から順に動かす
class LandMaker
{
    const int WaterLevel = 3, ElevationMinimum = -2, ElevationMaximum = 8;
    // 水位から何段高いかで選ぶ、陸の模様。青い 2 は海底だけに使う
    static readonly int[] LandTerrain = { 0, 1, 4, 3 };
    const int SeabedTerrain = 2;
    public readonly int[] Elevations;
    public int Moved;

    public LandMaker(params int[] elevations) => Elevations = elevations;

    // 陸にしたいセルの数
    public static int GetBudget(int cellCount, int landPercentage)
    {
        return (int)MathF.Round(cellCount * landPercentage * 0.01f);
    }

    public int Raise(int rise, int budget)
    {
        Moved = 0;
        if (budget <= 0) return budget;
        for (int i = 0; i < Elevations.Length; i++)
        {
            int original = Elevations[i];
            int elevation = original + rise;
            if (elevation > ElevationMaximum) continue;
            Elevations[i] = elevation;
            Moved++;
            if (original < WaterLevel && elevation >= WaterLevel)
            {
                budget--;
                if (budget == 0) break;
            }
        }
        return budget;
    }

    public int Sink(int sink, int budget)
    {
        Moved = 0;
        for (int i = 0; i < Elevations.Length; i++)
        {
            int original = Elevations[i];
            int elevation = original - sink;
            if (elevation < ElevationMinimum) continue;
            Elevations[i] = elevation;
            Moved++;
            if (original >= WaterLevel && elevation < WaterLevel) budget++;
        }
        return budget;
    }

    public static int GetTerrain(int elevation)
    {
        if (elevation < WaterLevel) return SeabedTerrain;
        return LandTerrain[Math.Min(elevation - WaterLevel, 3)];
    }
}
