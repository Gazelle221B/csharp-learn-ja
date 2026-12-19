Color red = new Color(1, 0, 0, 1), blue = new Color(0, 0, 1, 1);
Color cloud = new Color(0.8f, 0.4f, 0.2f, 0.9f);
Color smoke = new Color(0.2f, 0.6f, 1, 0.1f);
Particle plain = new Particle(false, true);
Particle flipbook = plain with { FlipbookBlending = true };

Console.WriteLine("[赤と青のコマ]");
foreach (float blend in new[] { 0, 0.25f, 0.75f, 1 })
    Show(FormattableString.Invariant($"割合{blend:F2}"),
        flipbook.MixFrames(red, blue, blend));
Console.WriteLine("[雲と煙のコマ]");
Show("割合0.30", flipbook.MixFrames(cloud, smoke, 0.3f));
Show("混ぜない設定", plain.MixFrames(cloud, smoke, 0.3f));

Color white = new Color(1, 1, 1, 1);
Console.WriteLine("[地の色]");
Show("本文のα", plain.GetColor(new Color(1, 1, 1, 0.8f), white,
    new Color(1, 1, 1, 0.5f)));
Color material = new Color(0.5f, 2, 0.8f, 0.75f);
Color vertex = new Color(0.6f, 0.25f, 0.5f, 0.4f);
Show("三つを掛ける", plain.GetColor(cloud, material, vertex));
Show("頂点の色がオフ", (plain with { VertexColors = false })
    .GetColor(cloud, material, vertex));
Show("消えかけの粒", plain.GetColor(cloud, material,
    vertex with { A = 0 }));

Console.WriteLine("[混ぜてから掛ける]");
Show("割合0.30", flipbook.Draw(cloud, smoke, 0.3f, material, vertex));
Show("割合0.60", flipbook.Draw(cloud, smoke, 0.6f, material, vertex));
Show("混ぜない設定", plain.Draw(cloud, smoke, 0.6f, material, vertex));

static void Show(string name, Color c)
{
    Console.WriteLine(name);
    Console.WriteLine(FormattableString.Invariant(
        $" {c.R:F2} {c.G:F2} {c.B:F2} α{c.A:F3}"));
}

// 材質のスイッチ
record Particle(bool FlipbookBlending, bool VertexColors)
{
    // current は今のコマ、next は次のコマから読んだ色。blend は 0〜1
    public Color MixFrames(Color current, Color next, float blend)
    {
        // TODO: スイッチがオンなら、RGB と α を割合で混ぜる
        return next;
    }

    // from から to へ、t の割合だけ進む
    static float Lerp(float from, float to, float t)
    {
        // TODO: 本文の a × (1−t) + b × t を計算する
        return from;
    }

    // image は画像、material は材質、vertex は粒の頂点の色
    public Color GetColor(Color image, Color material, Color vertex)
    {
        // TODO: 画像と材質の色を掛け、スイッチがオンなら頂点の色も掛ける
        return image;
    }

    static Color Multiply(Color a, Color b)
    {
        // TODO: RGB と α を、成分ごとに掛ける
        return a;
    }

    public Color Draw(Color current, Color next, float blend,
        Color material, Color vertex) =>
        GetColor(MixFrames(current, next, blend), material, vertex);
}

// Unity の型の代わりに、ここだけの小さな型を用意しています。
record struct Color(float R, float G, float B, float A);
