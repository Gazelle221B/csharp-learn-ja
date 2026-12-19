Show(new HexCell(3, 3, 3), new HexHash(0.55f, 0.2f, 0.35f, 0.75f, 0.25f));
Show(new HexCell(3, 3, 3), new HexHash(0.3f, 0.3f, 0.3f, 0.49f, 0.5f));
Show(new HexCell(1, 0, 3), new HexHash(0.4f, 0.1f, 0.79f, 0.5f, 0.1f));
Show(new HexCell(3, 3, 3), new HexHash(0.5f, 0.45f, 0.3f, 0.1f, 0f));
Show(new HexCell(1, 3, 0), new HexHash(0.5f, 0.7f, 0.2f, 0.99f, 0.75f));
Show(new HexCell(2, 2, 2), new HexHash(0.1f, 0.3f, 0.5f, 0.2f, 0.9f));
Show(new HexCell(0, 3, 3), new HexHash(0.1f, 0.5f, 0.45f, 0.6f, 0.2f));
Show(new HexCell(3, 1, 0), new HexHash(0.7f, 0.5f, 0.1f, 0.3f, 0.5f));
Show(new HexCell(1, 0, 0), new HexHash(0.39f, 0.2f, 0.3f, 0.6f, 0.5f));
Show(new HexCell(0, 2, 1), new HexHash(0f, 0.6f, 0.4f, 0f, 0f));

ShowPlaces("川も道もない", false, false, false, false, false);
ShowPlaces("別の辺に道", false, false, true, false, false);
ShowPlaces("別の辺に川", false, true, false, false, false);
ShowPlaces("この辺に道", false, false, true, false, true);
ShowPlaces("この辺に川", false, true, false, true, false);
ShowPlaces("水没", true, false, false, false, false);

static void Show(HexCell cell, HexHash hash)
{
    Print($"[{cell.Urban}{cell.Farm}{cell.Plant}]");
    Feature f = Feature.Choose(cell, hash);
    if (f == null)
    {
        Console.WriteLine("空き地");
        return;
    }
    string size = new[] { "大", "中", "小" }[f.Size];
    Print($"{size}の{f.Kind} 形{f.Variant} {f.Angle:F0}度");
}

static void ShowPlaces(string name, bool underwater,
    bool cellRiver, bool cellRoad, bool edgeRiver, bool edgeRoad)
{
    bool center = !underwater && !cellRiver && !cellRoad;
    bool edge = !underwater && !edgeRiver && !edgeRoad;
    Console.WriteLine($"[{name}]");
    Print($"中央 {center} 辺 {edge}");
}

// 小数点や負の符号が、環境で変わらないように表示する
static void Print(FormattableString text) =>
    Console.WriteLine(FormattableString.Invariant(text));

class HexCell
{
    // 建物・畑・植物の密度。どれも 0 から 3
    public readonly int Urban, Farm, Plant;

    public HexCell(int urban, int farm, int plant)
    {
        Urban = urban;
        Farm = farm;
        Plant = plant;
    }
}

struct HexHash
{
    public float A, B, C, D, E;

    public HexHash(float a, float b, float c, float d, float e)
    {
        A = a;
        B = b;
        C = c;
        D = d;
        E = e;
    }
}

class Feature
{
    static readonly float[][] thresholds =
    {
        new[] { 0f, 0f, 0.4f },
        new[] { 0f, 0.4f, 0.6f },
        new[] { 0.4f, 0.6f, 0.8f }
    };

    public string Kind;
    public int Size, Variant;
    public float Angle;

    // 大なら 0、中なら 1、小なら 2、置かないなら -1 を返す
    static int PickSize(int level, float hash)
    {
        if (level == 0) return -1;
        float[] limits = thresholds[level - 1];
        for (int i = 0; i < limits.Length; i++)
            if (hash < limits[i]) return i;
        return -1;
    }

    public static Feature Choose(HexCell cell, HexHash hash)
    {
        string kind = "建物";
        int size = PickSize(cell.Urban, hash.A);
        float usedHash = hash.A;

        int farm = PickSize(cell.Farm, hash.B);
        if (farm >= 0 && (size < 0 || hash.B < usedHash))
        {
            kind = "畑";
            size = farm;
            usedHash = hash.B;
        }

        int plant = PickSize(cell.Plant, hash.C);
        if (plant >= 0 && (size < 0 || hash.C < usedHash))
        {
            kind = "植物";
            size = plant;
        }
        if (size < 0) return null;

        Feature feature = new Feature { Kind = kind, Size = size };
        feature.Variant = (int)(hash.D * 2);
        feature.Angle = 360f * hash.E;
        return feature;
    }
}
