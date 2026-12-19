// 行、全体の行数、見える高さ、ノイズの 0 から 1 の値
foreach (HemisphereMode mode in Enum.GetValues<HemisphereMode>())
{
    string line = mode.ToString();
    foreach (int z in new[] { 0, 15, 24, 29 })
        line += FormattableString.Invariant(
            $" {Climate.GetTemperature(z, 30, 3, 0.5f, mode):F2}");
    Console.WriteLine(line);
}
foreach (var (view, noise) in new[]
    { (3, 0.5f), (6, 0.5f), (8, 0.5f), (3, 0), (3, 1), (6, 0.8f) })
{
    float value = Climate.GetTemperature(
        12, 30, view, noise, HemisphereMode.Both);
    Console.WriteLine(FormattableString.Invariant(
        $"高さ{view} ノイズ{noise} 気温{value:F3}"));
}

ShowLand("寒い帯", 0.05f, 4, false, 0.1f, 0.2f, 0.5f, 0.9f);
ShowLand("次の帯", 0.1f, 4, false, 0.1f, 0.2f, 0.5f, 0.9f);
ShowLand("境目の水分", 0.3f, 4, false, 0.11f, 0.12f, 0.28f, 0.85f);
ShowLand("暖かい帯", 0.6f, 4, false, 0.1f, 0.2f, 0.5f, 0.9f);
ShowLand("川がある", 0.6f, 4, true, 0.1f, 0.2f, 0.5f, 0.9f);
ShowLand("寒い川", 0.05f, 4, true, 0.1f, 0.2f, 0.5f, 0.9f);
ShowLand("標高5", 0.4f, 5, false, 0.1f, 0.2f, 0.5f, 0.9f);
ShowLand("標高6", 0.4f, 6, false, 0.1f, 0.2f, 0.5f, 0.9f);
ShowLand("標高8 に川", 0.4f, 8, true, 0.1f, 0.2f, 0.5f, 0.9f);

// 標高、水位、気温、隣の標高
ShowSeabed(2, 3, 0.5f, 3, 4, 3, 5, 2, 2);
ShowSeabed(2, 3, 0.05f, 3, 4, 3, 5, 2, 2);
ShowSeabed(2, 3, 0.5f, 3, 3, 4, 1, 2, 0);
ShowSeabed(2, 3, 0.05f, 3, 3, 4, 1, 2, 0);
ShowSeabed(2, 3, 0.5f, 3, 3, 3, 2, 1);
ShowSeabed(2, 3, 0.5f, 2, 1, 0, 2, 2, 2);
ShowSeabed(4, 5, 0.1f, 5, 5, 6, 5, 5, 5);
ShowSeabed(4, 5, 0.09f, 5, 5, 6, 5, 5, 5);
ShowSeabed(1, 3, 0.5f, 3, 3, 3, 3, 3, 3);

// 四つの水分について、模様-植物 を並べる
void ShowLand(string name, float temperature, int elevation, bool river,
    params float[] moistures)
{
    string line = "";
    foreach (float moisture in moistures)
    {
        Biome biome = Climate.GetLand(temperature, moisture, elevation, river);
        line += $" {biome.Terrain}-{biome.Plant}";
    }
    Console.WriteLine($"[{name}]");
    Console.WriteLine(line.TrimStart());
}

void ShowSeabed(int elevation, int water, float temperature,
    params int[] neighbors)
{
    int terrain = Climate.GetSeabed(elevation, water, temperature, neighbors);
    Console.WriteLine($"{elevation}/{water} 隣 {string.Join(" ", neighbors)}");
    Console.WriteLine(FormattableString.Invariant(
        $"  気温{temperature} 模様{terrain}"));
}

enum HemisphereMode { Both, North, South }

record struct Biome(int Terrain, int Plant);

static class Climate
{
    const int SeaLevel = 3, ElevationMaximum = 8;
    const float LowTemperature = 0, HighTemperature = 1, Jitter = 0.1f;
    static readonly float[] temperatureBands = { 0.1f, 0.3f, 0.6f };
    static readonly float[] moistureBands = { 0.12f, 0.28f, 0.85f };
    // 0 砂、1 草、2 寒い土地、3 岩、4 雪。上の行ほど寒い
    static readonly Biome[] biomes =
    {
        new(0, 0), new(4, 0), new(4, 0), new(4, 0),
        new(0, 0), new(2, 0), new(2, 1), new(2, 2),
        new(0, 0), new(1, 0), new(1, 1), new(1, 2),
        new(0, 0), new(1, 1), new(1, 2), new(1, 3)
    };

    public static float GetTemperature(int z, int height, int viewElevation,
        float noise, HemisphereMode mode)
    {
        float latitude = (float)z / height;
        if (mode == HemisphereMode.Both)
        {
            latitude *= 2;
            if (latitude > 1) latitude = 2 - latitude;
        }
        else if (mode == HemisphereMode.North) latitude = 1 - latitude;
        float temperature = LowTemperature +
            (HighTemperature - LowTemperature) * latitude;
        temperature *= 1 - (viewElevation - SeaLevel) /
            (ElevationMaximum - SeaLevel + 1f);
        temperature += (noise * 2 - 1) * Jitter;
        return temperature;
    }

    // 値が入る帯の番号。境目と同じ値は、次の帯に入る
    static int GetBand(float value, float[] bands)
    {
        int band = 0;
        while (band < bands.Length && value >= bands[band]) band++;
        return band;
    }

    public static Biome GetLand(
        float temperature, float moisture, int elevation, bool hasRiver)
    {
        int t = GetBand(temperature, temperatureBands);
        int m = GetBand(moisture, moistureBands);
        Biome biome = biomes[0];
        biome = biomes[t * 4 + m];
        int rockElevation = ElevationMaximum -
            (ElevationMaximum - SeaLevel) / 2;
        if (biome.Terrain == 0)
        {
            if (elevation >= rockElevation) biome.Terrain = 3;
        }
        else if (elevation == ElevationMaximum) biome.Terrain = 4;
        if (biome.Terrain == 4) biome.Plant = 0;
        else if (hasRiver && biome.Plant < 3) biome.Plant++;
        // 青い 2 は海底に使うので、材質の番号へ直す
        biome.Terrain = biome.Terrain switch
            { 4 => 3, 2 or 3 => 4, _ => biome.Terrain };
        return biome;
    }

    // 2 青、1 緑、4 岩、0 砂浜
    public static int GetSeabed(int elevation, int waterLevel,
        float temperature, int[] neighbors)
    {
        int terrain = 2;
        if (elevation == SeaLevel - 1)
        {
            int slopes = 0, cliffs = 0;
            foreach (int neighbor in neighbors)
            {
                if (neighbor == waterLevel) slopes++;
                else if (neighbor > waterLevel) cliffs++;
            }
            if (slopes + cliffs > 3) terrain = 1;
            else if (cliffs > 0) terrain = 4;
            else if (slopes > 0) terrain = 0;
            else terrain = 1;
        }
        else if (elevation >= SeaLevel) terrain = 1;
        if (terrain == 1 && temperature < temperatureBands[0]) terrain = 2;
        return terrain;
    }
}
