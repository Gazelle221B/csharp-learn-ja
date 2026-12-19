// 数字は明るさを 8 倍した値。文字列は、上の行から順に並べる
Image stairs = Image.Parse("666666666666666666666666",
    "222222226666666666666666", "222222222222222266666666",
    "222222222222222222222222");
Image wide = Image.Parse("66666666666666666666666666666666",
    "22222222666666666666666666666666", "22222222222222222222222266666666",
    "22222222222222222222222222222222");
Image line = Image.Parse("2222222222222222222222222222222222222222",
    "6666666666666666666666666666666666666666",
    "6666666666666666666666666666666666666666");
Image faint = Image.Parse("66666", "76667", "22222");
// 品質ごとに、一歩ずつ進む歩幅。最初の 1 も含む
float[] low = [1, 1.5f, 2, 2];
float[] medium = [1, 1.5f, 2, 2, 2, 2, 2, 2, 4];
float[] high = [1, 1, 1, 1, 1, 1.5f, 2, 2, 2, 2, 4];

Console.WriteLine("[縁の向きと、隣の明るさ]");
ShowEdge("上だけ明るい", "666", "222", "222");
ShowEdge("下が明るい", "222", "222", "666");
ShowEdge("右が明るい", "226", "226", "226");
ShowEdge("左だけ暗い", "166", "166", "166");
ShowEdge("上下の差が違う", "444", "222", "777");
ShowEdge("上下の差が同じ", "666", "444", "222");
ShowEdge("中央の列が強い", "272", "222", "225");
ShowEdge("横と縦が同じ", "262", "222", "226");
ShowEdge("角", "226", "222", "666");
ShowEdge("左の列で決まる", "666", "664", "442");
ShowEdge("縦の三行で決まる", "226", "226", "462");

Console.WriteLine("[端までの距離と差 左/右]");
ShowTrace("High 2番目", stairs, 9, 2, high);
ShowTrace("Medium 2番目", stairs, 9, 2, medium);
ShowTrace("High 7番目", stairs, 14, 2, high);
ShowTrace("長い縁 Low", wide, 9, 2, low);
ShowTrace("長い縁 High", wide, 9, 2, high);
ShowTrace("終わらない縁 Medium", line, 20, 1, medium);
ShowTrace("両端が少し明るい Low", faint, 2, 1, low);
ShowTrace("縦の縁 High", stairs.Turn(), 2, 9, high);

Console.WriteLine("[端から決める量]");
ShowBlend("本文 明るい側", new End(6, 0.3f), new End(2, -0.3f), 0.8f);
ShowBlend("本文 暗い側", new End(6, 0.3f), new End(2, -0.3f), 0.2f);
ShowBlend("課題3", new End(3, -0.2f), new End(9, 0.1f), 0.6f);
ShowBlend("暗い側の近い端", new End(1, 0.2f), new End(4, 0.2f), 0.4f);
ShowBlend("差が0の端", new End(1, 0), new End(4, -0.2f), 0.6f);
ShowBlend("平均と同じ中央", new End(1, 0.2f), new End(4, 0.2f), 0.5f);

Console.WriteLine("[仕上がりの明るさ]");
Show("明るい側 左の端の近く", stairs, 9, 2, high, 0);
Show("明るい側 右の端の近く", stairs, 14, 2, high, 0);
Show("暗い側 右の端の近く", stairs, 14, 1, high, 0);
Show("Medium", stairs, 9, 2, medium, 0);
Show("近所の量0.1875", stairs, 9, 2, high, 0.1875f);
Show("近所の量0.4", stairs, 9, 2, high, 0.4f);
Show("縦の縁", stairs.Turn(), 2, 9, high, 0);
Show("縦の縁 暗い側", stairs.Turn(), 1, 14, high, 0.1f);

static void ShowEdge(string name, params string[] rows)
{
    Edge edge = new Fxaa(Image.Parse(rows), [1]).FindEdge(1, 1);
    string side = edge.IsHorizontal
        ? (edge.Side > 0 ? "横 上" : "横 下")
        : (edge.Side > 0 ? "縦 右" : "縦 左");
    Console.WriteLine(name);
    Print($" {side} {edge.Other:F3}");
}

static void ShowTrace(string name, Image image, int x, int y, float[] steps)
{
    Fxaa fxaa = new Fxaa(image, steps);
    Edge edge = fxaa.FindEdge(x, y);
    End back = fxaa.TraceEdge(x, y, edge, -1);
    End ahead = fxaa.TraceEdge(x, y, edge, 1);
    Console.WriteLine(name);
    Print($" {back.Distance:F1} {back.Delta:F4}");
    Print($" {ahead.Distance:F1} {ahead.Delta:F4}");
}

static void ShowBlend(string name, End ahead, End back, float middle)
{
    float blend = Fxaa.GetEdgeBlend(ahead, back, middle, 0.5f);
    Console.WriteLine(name);
    Print($" {blend:F3}");
}

static void Show(string name, Image image, int x, int y, float[] steps,
    float nearby)
{
    float result = new Fxaa(image, steps).Resolve(x, y, nearby);
    Console.WriteLine(name);
    Print($" {image.Read(x, y):F3}→{result:F3}");
}

// 小数点や負の符号が、環境で変わらないように表示する
static void Print(FormattableString text) =>
    Console.WriteLine(FormattableString.Invariant(text));

// Side は、上か右へずらすなら 1、下か左なら −1。Other はその隣の明るさ
record Edge(bool IsHorizontal, int Side, float Other);
// 端までの距離と、そこの明るさから両側の平均を引いた差
record End(float Distance, float Delta);

record Fxaa(Image Image, float[] Steps)
{
    public Edge FindEdge(int x, int y)
    {
        float m = Image.Read(x, y); // n、e、s、w は上、右、下、左
        float n = Image.Read(x, y + 1), e = Image.Read(x + 1, y);
        float s = Image.Read(x, y - 1), w = Image.Read(x - 1, y);
        float ne = Image.Read(x + 1, y + 1), se = Image.Read(x + 1, y - 1);
        float sw = Image.Read(x - 1, y - 1), nw = Image.Read(x - 1, y + 1);
        float horizontal = 2 * MathF.Abs(n + s - 2 * m)
            + MathF.Abs(ne + se - 2 * e) + MathF.Abs(nw + sw - 2 * w);
        float vertical = 2 * MathF.Abs(e + w - 2 * m)
            + MathF.Abs(ne + nw - 2 * n) + MathF.Abs(se + sw - 2 * s);
        bool isHorizontal = horizontal >= vertical;
        float ahead = isHorizontal ? n : e, back = isHorizontal ? s : w;
        return MathF.Abs(back - m) > MathF.Abs(ahead - m)
            ? new Edge(isHorizontal, -1, back)
            : new Edge(isHorizontal, 1, ahead);
    }

    // direction は、縁に沿って進む向き。右か上なら 1、左か下なら −1
    public End TraceEdge(int x, int y, Edge edge, int direction)
    {
        float m = Image.Read(x, y), average = (m + edge.Other) / 2;
        float threshold = MathF.Abs(m - edge.Other) * 0.25f;
        float distance = 0, delta = 0;
        foreach (float step in Steps)
        {
            distance += step;
            float along = direction * distance, across = edge.Side * 0.5f;
            delta = (edge.IsHorizontal
                ? Image.Read(x + along, y + across)
                : Image.Read(x + across, y + along)) - average;
            if (MathF.Abs(delta) >= threshold)
                return new End(distance, delta);
        }
        return new End(distance + 8, delta);
    }

    // ahead は右か上の端、back は左か下の端
    public static float GetEdgeBlend(End ahead, End back, float middle,
        float average)
    {
        End near = ahead.Distance <= back.Distance ? ahead : back;
        if ((near.Delta >= 0) == (middle >= average)) return 0;
        return 0.5f - near.Distance / (ahead.Distance + back.Distance);
    }

    // nearby は、近所の平均から決めた量
    public float Resolve(int x, int y, float nearby)
    {
        Edge edge = FindEdge(x, y);
        float m = Image.Read(x, y);
        float blend = GetEdgeBlend(TraceEdge(x, y, edge, 1),
            TraceEdge(x, y, edge, -1), m, (m + edge.Other) / 2);
        float shift = edge.Side * MathF.Max(nearby, blend);
        return edge.IsHorizontal
            ? Image.Read(x, y + shift) : Image.Read(x + shift, y);
    }
}

// 明るさの画像。x は右へ、y は上へ増え、画素の真ん中が整数になる
record Image(float[,] Pixels)
{
    public static Image Parse(params string[] rows)
    {
        int height = rows.Length, width = rows[0].Length;
        float[,] pixels = new float[height, width];
        for (int y = 0; y < height; y++)
            for (int x = 0; x < width; x++)
                pixels[y, x] = (rows[height - 1 - y][x] - '0') / 8f;
        return new Image(pixels);
    }

    // 横と縦を入れ替えた画像
    public Image Turn()
    {
        int height = Pixels.GetLength(0), width = Pixels.GetLength(1);
        float[,] pixels = new float[width, height];
        for (int y = 0; y < height; y++)
            for (int x = 0; x < width; x++)
                pixels[x, y] = Pixels[y, x];
        return new Image(pixels);
    }

    // 間の位置では、まわりの四画素を混ぜる。端の外では、端の画素を読む
    public float Read(float x, float y)
    {
        int left = (int)MathF.Floor(x), bottom = (int)MathF.Floor(y);
        float u = x - left, v = y - bottom;
        float low = Get(left, bottom) * (1 - u)
            + Get(left + 1, bottom) * u;
        float high = Get(left, bottom + 1) * (1 - u)
            + Get(left + 1, bottom + 1) * u;
        return low * (1 - v) + high * v;
    }

    float Get(int x, int y) =>
        Pixels[Math.Clamp(y, 0, Pixels.GetLength(0) - 1),
            Math.Clamp(x, 0, Pixels.GetLength(1) - 1)];
}
