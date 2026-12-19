// 標高/水位。中央だけが水中で、東隣は一段低い
ClimateMap map = new ClimateMap(0,
    "3/0 3/0 3/0",
    "3/0 2/3 2/0",
    "3/0 3/0 3/0");
map.EvolveClimate();
Show("中央の海から一回");
map.EvolveClimate();
Show("もう一回");
map.WindDirection = HexDirection.E;
map.WindStrength = 1;
map.EvolveClimate();
Show("風を弱くする");

// 左に海、中央に山、右手前に高い湖がある。どのセルも水分 0.1 から始まる
map = new ClimateMap(0.1f,
    "0/3 3/0 6/0 3/0",
    "1/3 4/0 10/0 3/0",
    "0/3 3/0 8/0 2/7");
map.WindDirection = HexDirection.W;
map.EvolveClimate();
Show("西風の一回目");
for (int i = 0; i < 39; i++) map.EvolveClimate();
Show("西風の40回目");
foreach (float moisture in new[]
    { 0, 0.049f, 0.05f, 0.119f, 0.12f, 0.279f, 0.28f, 0.849f, 0.85f, 1 })
{
    var (terrain, plant) = ClimateMap.GetTerrain(moisture, false);
    Console.WriteLine(FormattableString.Invariant(
        $"水分{moisture} 模様{terrain} 植物{plant}"));
}

void Show(string name)
{
    Console.WriteLine($"[{name}]");
    ShowMap("水分", climate => climate.Moisture);
    ShowMap("雲", climate => climate.Clouds);
    string terrains = "模様 ";
    for (int i = 0; i < map.Climate.Length; i++)
        terrains += ClimateMap.GetTerrain(
            map.Climate[i].Moisture, map.IsUnderwater(i)).terrain;
    Console.WriteLine(terrains);
}

void ShowMap(string name, Func<ClimateData, float> read)
{
    Console.WriteLine(name);
    for (int row = map.Height - 1; row >= 0; row--)
    {
        string line = row % 2 == 0 ? "" : " ";
        for (int column = 0; column < map.Width; column++)
        {
            float value = read(map.Climate[column + row * map.Width]);
            line += FormattableString.Invariant($"{value:F3} ");
        }
        Console.WriteLine(line.TrimEnd());
    }
}

enum HexDirection { NE, E, SE, SW, W, NW }

struct ClimateData
{
    public float Moisture, Clouds;
}

class ClimateMap
{
    const float RunoffFactor = 0.25f, SeepageFactor = 0.125f;
    const int ElevationMaximum = 8;
    // 風が吹いてくる方角と、その強さ
    public HexDirection WindDirection = HexDirection.NW;
    public float WindStrength = 4;
    public readonly int Width, Height;
    readonly int[] elevations, waterLevels;
    // 今の値を読む組と、次の値を足し込む組
    public ClimateData[] Climate;
    ClimateData[] nextClimate;

    public ClimateMap(float startingMoisture, params string[] map)
    {
        Height = map.Length;
        Width = map[0].Split(' ').Length;
        elevations = new int[Width * Height];
        waterLevels = new int[Width * Height];
        Climate = new ClimateData[Width * Height];
        nextClimate = new ClimateData[Width * Height];
        for (int i = 0; i < Climate.Length; i++)
        {
            string cell = map[Height - 1 - i / Width].Split(' ')[i % Width];
            elevations[i] = cell.Split('/')[0].Aggregate(0,
                (number, digit) => number * 10 + digit - '0');
            waterLevels[i] = cell.Split('/')[1][0] - '0';
            Climate[i].Moisture = startingMoisture;
        }
    }

    public bool IsUnderwater(int cell) => waterLevels[cell] > elevations[cell];

    int GetViewElevation(int cell) =>
        Math.Max(elevations[cell], waterLevels[cell]);

    public void EvolveClimate()
    {
        for (int i = 0; i < Climate.Length; i++) EvolveCell(i);
        (Climate, nextClimate) = (nextClimate, Climate);
    }

    void EvolveCell(int cell)
    {
        ClimateData current = Climate[cell];
        // 蒸発と雨は、一つ目の演習と同じ
        if (IsUnderwater(cell))
        {
            current.Moisture = 1;
            current.Clouds += 0.5f;
        }
        else
        {
            float evaporation = current.Moisture * 0.5f;
            current.Moisture -= evaporation;
            current.Clouds += evaporation;
        }
        float precipitation = current.Clouds * 0.25f;
        current.Clouds -= precipitation;
        current.Moisture += precipitation;

        int view = GetViewElevation(cell);
        float maximum = 1 - view / (ElevationMaximum + 1f);
        maximum = MathF.Max(0, maximum);
        if (current.Clouds > maximum)
        {
            current.Moisture += current.Clouds - maximum;
            current.Clouds = maximum;
        }

        float runoff = current.Moisture * RunoffFactor / 6;
        float seepage = current.Moisture * SeepageFactor / 6;
        for (int i = 0; i < 6; i++)
        {
            HexDirection d = (HexDirection)i;
            int neighbor = GetNeighbor(cell, i);
            // 盤の外へ出た雲は失われる
            if (neighbor < 0) continue;
            ref ClimateData next = ref nextClimate[neighbor];
            HexDirection main = (HexDirection)(((int)WindDirection + 3) % 6);
            float dispersal = current.Clouds / (5 + WindStrength);
            next.Clouds += d == main ? dispersal * WindStrength : dispersal;
            int delta = GetViewElevation(neighbor) - view;
            if (delta < 0)
            {
                current.Moisture -= runoff;
                next.Moisture += runoff;
            }
            else if (delta == 0)
            {
                current.Moisture -= seepage;
                next.Moisture += seepage;
            }
        }
        nextClimate[cell].Moisture = MathF.Min(1,
            nextClimate[cell].Moisture + current.Moisture);
        Climate[cell] = new ClimateData();
    }

    public static (int terrain, int plant) GetTerrain(
        float moisture, bool isUnderwater)
    {
        if (isUnderwater) return (2, 0);
        if (moisture < 0.05f) return (4, 0);
        if (moisture < 0.12f) return (0, 0);
        if (moisture < 0.28f) return (3, 0);
        return (1, moisture < 0.85f ? 0 : 3);
    }

    // 方角は NE、E、SE、SW、W、NW の順。盤の外なら -1
    int GetNeighbor(int cell, int direction)
    {
        int odd = cell / Width & 1;
        var (column, row) = direction switch
        {
            0 => (odd, 1),
            1 => (1, 0),
            2 => (odd, -1),
            3 => (odd - 1, -1),
            4 => (-1, 0),
            _ => (odd - 1, 1)
        };
        column += cell % Width;
        row += cell / Width;
        if (column < 0 || column >= Width || row < 0 || row >= Height)
            return -1;
        return column + row * Width;
    }
}
