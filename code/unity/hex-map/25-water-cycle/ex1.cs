Show("陸", 0.4f, 0, false);
Show("乾いた陸", 0, 0.6f, false);
Show("雲が残る陸", 0.6f, 0.1f, false);
Show("水中", 0, 0, true);
Show("雲が残る水中", 0.3f, 0.7f, true);
Repeat("陸を4回", 0.4f, false);
Repeat("水中を4回", 0.4f, true);

static void Show(string name, float moisture, float clouds, bool underwater)
{
    Console.WriteLine($"[{name}]");
    ClimateData climate = new ClimateData(moisture, clouds);
    Print("はじめ", climate);
    climate = Weather.Evaporate(climate, underwater);
    Print("蒸発後", climate);
    climate = Weather.Rain(climate);
    Print("雨の後", climate);
}

static void Repeat(string name, float moisture, bool underwater)
{
    Console.WriteLine($"[{name}]");
    ClimateData climate = new ClimateData(moisture, 0);
    for (int i = 1; i <= 4; i++)
    {
        climate = Weather.Rain(Weather.Evaporate(climate, underwater));
        Print($"{i}回目", climate);
    }
}

// 小数点や負の符号が、環境で変わらないように表示する
static void Print(string name, ClimateData climate) =>
    Console.WriteLine(FormattableString.Invariant(
        $"{name} 水{climate.Moisture:F5} 雲{climate.Clouds:F5}"));

// 地面の水分と、空の雲
record struct ClimateData(float Moisture, float Clouds);

static class Weather
{
    const float EvaporationFactor = 0.5f, PrecipitationFactor = 0.25f;

    public static ClimateData Evaporate(ClimateData climate, bool isUnderwater)
    {
        if (isUnderwater)
        {
            climate.Moisture = 1;
            climate.Clouds += EvaporationFactor;
        }
        else
        {
            float evaporation = climate.Moisture * EvaporationFactor;
            climate.Moisture -= evaporation;
            climate.Clouds += evaporation;
        }
        return climate;
    }

    public static ClimateData Rain(ClimateData climate)
    {
        float precipitation = climate.Clouds * PrecipitationFactor;
        climate.Clouds -= precipitation;
        climate.Moisture += precipitation;
        return climate;
    }
}
