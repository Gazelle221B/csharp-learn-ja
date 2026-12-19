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
        // TODO: 全部のセルを調べ終えたら、今の組と次の組を入れ替える
        Climate = nextClimate;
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
        // TODO: 高さで決まる雲の上限を求め、越えた分を水分へ移す


        float runoff = current.Moisture * RunoffFactor / 6;
        float seepage = current.Moisture * SeepageFactor / 6;
        for (int i = 0; i < 6; i++)
        {
            HexDirection d = (HexDirection)i;
            int neighbor = GetNeighbor(cell, i);
            // 盤の外へ出た雲は失われる
            if (neighbor < 0) continue;
            ref ClimateData next = ref nextClimate[neighbor];
            // TODO: 雲を分け、風下にだけ風の強さの分を多く渡す

            int delta = GetViewElevation(neighbor) - view;
            // TODO: 低い隣へは流れる量、同じ高さの隣へはしみ込む量を移す

        }
        // TODO: 残った水分を次の組へ足して 1 で止め、今の欄を 0 へ戻す

    }

    public static (int terrain, int plant) GetTerrain(
        float moisture, bool isUnderwater)
    {
        if (isUnderwater) return (2, 0);
        // TODO: 0.05、0.12、0.28、0.85 を境に、陸の模様と植物を選ぶ
        return (1, 0);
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
