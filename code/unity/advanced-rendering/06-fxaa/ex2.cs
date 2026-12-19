Image stairs = Image.Create(24, 5, 0, (x, y) => y <= 3 - x / 8);
Image gray = Image.Create(24, 5, 0.5f, (x, y) => y <= 3 - x / 8);
Image turned = Image.Create(5, 24, 0, (x, y) => x <= 3 - y / 8);
Image flipped = Image.Create(24, 5, 0, (x, y) => y >= 1 + x / 8);
Image wide = Image.Create(60, 4, 0, (x, y) => y <= (x < 40 ? 2 : 1));
Image dot = Image.Create(5, 5, 0, (x, y) => x == 2 && y == 2);
Quality high = new Quality([1, 1.5f, 2, 2, 2, 2, 2, 2, 2, 4], 8);
Quality low = new Quality([1, 1.5f, 2, 4], 12);

ShowEdge("模様1", [0.2f, 0.2f, 0.5f, 0.2f, 0.8f, 0.8f, 0.8f, 1, 0.2f]);
ShowEdge("模様2", [0.2f, 0.2f, 0.8f, 0.2f, 0.8f, 1, 0.5f, 0.8f, 0.2f]);
ShowEdge("模様3", [0.2f, 0, 0.2f, 0.8f, 0.5f, 0.5f, 0.5f, 0.5f, 0.8f]);
ShowEdge("模様4", [0.2f, 0.8f, 0, 0.2f, 0, 0, 0.5f, 0, 0.5f]);
Show("段 明るい側 7番目", new Fxaa(stairs, high), 14, 2, 0);
Show("段 明るい側 2番目", new Fxaa(stairs, high), 9, 2, 0);
Show("段 暗い側 2番目", new Fxaa(stairs, high), 9, 3, 0);
Show("段 暗い側 7番目", new Fxaa(stairs, high), 14, 3, 0);
Show("段 平均0.3", new Fxaa(stairs, high), 14, 2, 0.3f);
Show("灰色の段", new Fxaa(gray, high), 14, 2, 0);
Show("縦の段", new Fxaa(turned, high), 2, 14, 0);
Show("縦の段 暗い側", new Fxaa(turned, high), 3, 9, 0);
Show("上が明るい段", new Fxaa(flipped, high), 14, 2, 0);
Show("長い段", new Fxaa(wide, high), 38, 2, 0);
Show("長い段 低品質", new Fxaa(wide, low), 38, 2, 0);
Show("点", new Fxaa(dot, high), 2, 2, 0.5f);

// 3 × 3 の明るさは、左上から右へ、上の行から順に並べる
static void ShowEdge(string name, float[] l)
{
    Image image = new Image(new[,]
        { { l[6], l[7], l[8] }, { l[3], l[4], l[5] }, { l[0], l[1], l[2] } });
    Edge edge = new Fxaa(image, new Quality([1], 8)).FindEdge(1, 1);
    Console.WriteLine($"{name} {Describe(edge)}");
}

static string Describe(Edge edge) => edge.IsHorizontal
    ? (edge.Side > 0 ? "横 上" : "横 下")
    : (edge.Side > 0 ? "縦 右" : "縦 左");

static void Show(string title, Fxaa fxaa, int x, int y, float pixelBlend)
{
    Edge edge = fxaa.FindEdge(x, y);
    float blend = fxaa.GetEdgeBlend(x, y, edge);
    float result = fxaa.Resolve(x, y, pixelBlend);
    Console.WriteLine($"[{title}]");
    Print($"{Describe(edge)} 量{blend:F3} 色{result:F3}");
}

// 小数点や負の符号が、環境で変わらないように表示する
static void Print(FormattableString text) =>
    Console.WriteLine(FormattableString.Invariant(text));

// Side は、縁の向こう側が上か右なら 1、下か左なら −1
record Edge(bool IsHorizontal, int Side, float Opposite, float Gradient);
record End(float Distance, float Delta); // 端までの距離と、平均との差
record Quality(float[] Steps, float Guess); // 進む歩幅と、見積もる距離

record Fxaa(Image Image, Quality Quality)
{
    public Edge FindEdge(int x, int y)
    {
        float m = Image.Read(x, y), n = Image.Read(x, y + 1);
        float s = Image.Read(x, y - 1), e = Image.Read(x + 1, y);
        float w = Image.Read(x - 1, y), ne = Image.Read(x + 1, y + 1);
        float nw = Image.Read(x - 1, y + 1), se = Image.Read(x + 1, y - 1);
        float sw = Image.Read(x - 1, y - 1);
        float horizontal = MathF.Abs(n + s - 2 * m) * 2
            + MathF.Abs(ne + se - 2 * e) + MathF.Abs(nw + sw - 2 * w);
        float vertical = MathF.Abs(e + w - 2 * m) * 2
            + MathF.Abs(ne + nw - 2 * n) + MathF.Abs(se + sw - 2 * s);
        bool isHorizontal = horizontal >= vertical;

        float positive = isHorizontal ? n : e;
        float negative = isHorizontal ? s : w;
        float up = MathF.Abs(positive - m), down = MathF.Abs(negative - m);
        return up < down
            ? new Edge(isHorizontal, -1, negative, down)
            : new Edge(isHorizontal, 1, positive, up);
    }

    // 縁の線の上を、縁に沿って along だけ進んだ所の明るさ
    float ReadLine(int x, int y, Edge edge, float along) =>
        edge.IsHorizontal
            ? Image.Read(x + along, y + edge.Side * 0.5f)
            : Image.Read(x + edge.Side * 0.5f, y + along);

    // direction は、進む向き（1 か −1）
    End FindEnd(int x, int y, Edge edge, int direction)
    {
        float average = (Image.Read(x, y) + edge.Opposite) * 0.5f;
        float distance = 0, delta = 0;
        foreach (float step in Quality.Steps)
        {
            distance += step;
            delta = ReadLine(x, y, edge, direction * distance) - average;
            if (MathF.Abs(delta) >= edge.Gradient * 0.25f)
                return new End(distance, delta);
        }
        return new End(distance + Quality.Guess, delta);
    }

    public float GetEdgeBlend(int x, int y, Edge edge)
    {
        float average = (Image.Read(x, y) + edge.Opposite) * 0.5f;
        End p = FindEnd(x, y, edge, 1), n = FindEnd(x, y, edge, -1);
        End near = p.Distance <= n.Distance ? p : n;
        bool isBright = Image.Read(x, y) - average >= 0;
        if (near.Delta >= 0 == isBright) return 0;
        return 0.5f - near.Distance / (p.Distance + n.Distance);
    }

    // pixelBlend は、まわりの平均から決めた量
    public float Resolve(int x, int y, float pixelBlend)
    {
        Edge edge = FindEdge(x, y);
        float blend = MathF.Max(pixelBlend, GetEdgeBlend(x, y, edge));
        float shift = edge.Side * blend;
        return edge.IsHorizontal
            ? Image.Read(x, y + shift)
            : Image.Read(x + shift, y);
    }
}

// 明るさの画像。x は右へ、y は上へ増え、画素の真ん中が整数になる
record Image(float[,] Pixels)
{
    public static Image Create(int width, int height, float dark,
        Func<int, int, bool> isBright)
    {
        float[,] pixels = new float[height, width];
        for (int y = 0; y < height; y++)
            for (int x = 0; x < width; x++)
                pixels[y, x] = isBright(x, y) ? 1 : dark;
        return new Image(pixels);
    }

    // 間の位置では、まわりの 4 画素を混ぜる。端の外では、端の画素を読む
    public float Read(float x, float y)
    {
        int left = (int)MathF.Floor(x), bottom = (int)MathF.Floor(y);
        float a = Get(left, bottom), b = Get(left + 1, bottom);
        float c = Get(left, bottom + 1), d = Get(left + 1, bottom + 1);
        float low = a + (b - a) * (x - left);
        float top = c + (d - c) * (x - left);
        return low + (top - low) * (y - bottom);
    }

    float Get(int x, int y) =>
        Pixels[Math.Clamp(y, 0, Pixels.GetLength(0) - 1),
            Math.Clamp(x, 0, Pixels.GetLength(1) - 1)];
}
