Show("扇 地形3", TerrainTypes.ForFan(3), new Weights(1f, 0f, 0f));

Console.WriteLine("[辺 地形0から2]");
Print($"番号 {TerrainTypes.ForStrip(0, 2)}");
for (int step = 0; step <= 5; step++)
    Print($"{step}: {Weights.TerraceLerp(step)}");

Console.WriteLine("[辺 地形4から1]");
Print($"番号 {TerrainTypes.ForStrip(4, 1)}");

TerrainTypes corner = TerrainTypes.ForCorner(4, 1, 3);
Show("角の下", corner, new Weights(1f, 0f, 0f));
Show("右の崖 差2", corner, Weights.GetBoundary(0, 2, true));
Show("右の崖 差-4", corner, Weights.GetBoundary(4, 0, true));
Show("左の崖 差3", corner, Weights.GetBoundary(1, 4, false));
Show("左の崖 差-2", corner, Weights.GetBoundary(3, 1, false));

static void Show(string name, TerrainTypes types, Weights weights)
{
    Console.WriteLine($"[{name}]");
    Print($"番号 {types}");
    Print($"配分 {weights}");
}

// 小数点や負の符号が、環境で変わらないように表示する
static void Print(FormattableString text) =>
    Console.WriteLine(FormattableString.Invariant(text));

// 面の全頂点で共通の、三枚ぶんの地形番号
struct TerrainTypes
{
    public int X, Y, Z;

    public TerrainTypes(int x, int y, int z)
    {
        X = x;
        Y = y;
        Z = z;
    }

    // TODO: 一つのセルの面では、三つとも同じ番号にする
    public static TerrainTypes ForFan(int cell) =>
        new TerrainTypes(0, 0, 0);

    // TODO: 自分、隣の順に置き、使わない三つ目も自分の番号で埋める
    public static TerrainTypes ForStrip(int cell, int neighbor) =>
        new TerrainTypes(0, 0, 0);

    // TODO: 下、左、右のセルの順に置く
    public static TerrainTypes ForCorner(int bottom, int left, int right) =>
        new TerrainTypes(0, 0, 0);

    public override string ToString() => $"{X} {Y} {Z}";
}

// 三枚の画像を混ぜる割合
struct Weights
{
    public float R, G, B;

    public Weights(float r, float g, float b)
    {
        R = r;
        G = g;
        B = b;
    }

    // 段の step 番目での、一枚目から二枚目への配分
    public static Weights TerraceLerp(int step)
    {
        // TODO: 横と同じ割合で、一枚目から二枚目へ移す
        return new Weights(0f, 0f, 0f);
    }

    // 崖が右のセルへ続くなら三枚目、左のセルなら二枚目と混ぜる
    public static Weights GetBoundary(int bottom, int top, bool isRight)
    {
        // TODO: 標高一つ分だけ進んだ分け目の配分を求める
        return new Weights(0f, 0f, 0f);
    }

    static Weights Lerp(Weights a, Weights b, float t) => new Weights(
        a.R + (b.R - a.R) * t, a.G + (b.G - a.G) * t, a.B + (b.B - a.B) * t);

    public override string ToString() =>
        FormattableString.Invariant($"{R:F3} {G:F3} {B:F3}");
}
