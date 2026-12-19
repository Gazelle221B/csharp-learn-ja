// 床の一点で読んだシャドウマスク。赤、緑、青、透明度の順
float[] mask = { 0.25f, 0.75f, 0.5f, 0.1f };

Light a = new Light("A", LightMode.Mixed, 0, 0.8f, true, 0.5f);
Light b = new Light("B", LightMode.Mixed, 1, 0.6f, true, 0.2f);
Light c = new Light("C", LightMode.Mixed, 3, 0.5f, false, 1);
Light d = new Light("D", LightMode.Realtime, 2, 1, true, 0.6f);

Show("二つの光", 0.5f, a, b);
Show("Aを無効にする", 0.5f, a with { Enabled = false }, b);
Show("距離の外", 0, a, b);
Show("重み0.25", 0.25f, a);
Show("影を描く相手がいないC", 0.5f, c, b);
Show("保存した影がないD", 0.5f, d, a);
Show("Dに影を描く相手もいない", 0.5f, d with { HasCasters = false });
Show("Aの影の強さが0", 0.5f, a with { Strength = 0 }, b);
Show("Aの影の強さが0.01", 1, a with { Strength = 0.01f }, b);
Show("焼いた光は一覧に入れない", 0.5f,
    a with { Mode = LightMode.Baked }, b);
Show("五つ目は入れない", 0.5f, a, b, c, d, b with { Name = "E" });

void Show(string name, float weight, params Light[] lights)
{
    Console.WriteLine($"[{name}]");
    List<ShadowData> list = Shadows.Collect(lights);
    // 影の画像。予約した区画に、その光から描いた影を入れる
    float[] atlas = Enumerable.Repeat(9f, 16).ToArray();
    foreach (ShadowData data in list.Where(data => data.Strength > 0))
        atlas[data.Tile] = lights.First(l => l.Name == data.Name).Realtime;
    foreach (ShadowData data in list)
    {
        float ratio = Shadows.GetLightRatio(data, mask, atlas, weight);
        Console.WriteLine(FormattableString.Invariant(
            $"{data.Name} {data.Strength:F2} 区{data.Tile} ")
            + FormattableString.Invariant($"番{data.Channel} {ratio:F3}"));
    }
}

enum LightMode { Realtime, Mixed, Baked }

// Channel は、焼いたときに光へ割り当てられた番号（0〜3）。
// HasCasters は、その場で影を描く相手がいるか。
// Realtime は、その場の影の比較結果（0 は影の中、1 は影の外）
record Light(string Name, LightMode Mode, int Channel, float Strength,
    bool HasCasters, float Realtime, bool Enabled = true);

// GPU へ渡す値。区画を取れなければ、Strength を負にする
record ShadowData(string Name, float Strength, int Tile, int Channel);

static class Shadows
{
    const int MaxLights = 4, CascadeCount = 4;

    public static List<ShadowData> Collect(Light[] lights)
    {
        List<ShadowData> result = new List<ShadowData>();
        int reserved = 0;
        foreach (Light light in lights)
        {
            if (!light.Enabled || light.Mode == LightMode.Baked) continue;
            if (result.Count == MaxLights) break;
            int channel = light.Mode == LightMode.Mixed ? light.Channel : -1;
            if (light.Strength <= 0)
                result.Add(new ShadowData(light.Name, 0, 0, -1));
            else if (light.HasCasters)
            {
                result.Add(new ShadowData(light.Name, light.Strength,
                    reserved * CascadeCount, channel));
                reserved++;
            }
            else
                result.Add(new ShadowData(light.Name, -light.Strength, 0,
                    channel));
        }
        return result;
    }

    public static float GetBaked(float[] mask, int channel)
    {
        return channel < 0 ? 1 : mask[channel];
    }

    // weight は、距離に応じてその場の影を使う割合
    public static float GetLightRatio(ShadowData data, float[] mask,
        float[] atlas, float weight)
    {
        float shadow = GetBaked(mask, data.Channel);
        if (data.Strength > 0)
            shadow = Lerp(shadow, atlas[data.Tile], weight);
        return Lerp(1, shadow, MathF.Abs(data.Strength));
    }

    // from から to へ、t の割合だけ進む
    static float Lerp(float from, float to, float t) => from + (to - from) * t;
}
