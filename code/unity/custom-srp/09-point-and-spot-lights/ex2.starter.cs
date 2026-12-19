const LightType Sun = LightType.Directional, Lamp = LightType.Point;
const LightType Torch = LightType.Spot;

Console.WriteLine("[角度の係数 内40 外80]");
Vector2 spot = OtherLights.GetSpotAngles(40, 80);
foreach (float degrees in new[] { 0, 20, 25, 30, 35, 40, 60 })
    ShowAngle(spot, degrees);
float middle = (GetCosine(20) + GetCosine(40)) / 2;
Print($"コサインの中間 {OtherLights.SpotAttenuation(middle, spot):F2}");
Console.WriteLine("[角度の係数 内20 外60]");
ShowAngle(OtherLights.GetSpotAngles(20, 60), 20);

Console.WriteLine("[境目の幅がない]");
ShowAngle(OtherLights.GetSpotAngles(80, 80), 39.97f);
ShowAngle(OtherLights.GetSpotAngles(79.99f, 80), 39.97f);
Console.WriteLine("[点光源は角度を見ない]");
ShowAngle(new Vector2(0, 1), 180);

Console.WriteLine("[番号の対応]");
ShowMap("本文の順", new Light(Sun), new Light(Lamp), new Light(Torch));
ShowMap("課題の順", new Light(Torch), new Light(Sun), new Light(Lamp));
ShowMap("焼いた電球", new Light(Lamp, true), new Light(Torch),
    new Light(Sun), new Light(Lamp));
Light[] many = [new Light(Sun), .. Enumerable.Repeat(new Light(Lamp), 70)];
int[] manyMap = OtherLights.MakeIndexMap(many);
Print($"電球70個の64個目 {manyMap[64]}");
Print($"電球70個の65個目 {manyMap[65]}");

Console.WriteLine("[箱ごとの番号]");
int[] map = OtherLights.MakeIndexMap(
    [new Light(Sun), new Light(Lamp), new Light(Torch)]);
ShowObject("左の箱", map, 0, 1);
ShowObject("右の箱", map, 2, 0);
ShowObject("両方届く箱", map, 2, 1);
ShowObject("大きな床", manyMap, 9, 8, 0, 7, 6, 5, 4, 3, 2, 1);
ShowObject("表にない光", manyMap, 64, 65, 66);

static float GetCosine(float degrees) => MathF.Cos(degrees * MathF.PI / 180);

static void ShowAngle(Vector2 angles, float degrees)
{
    float value = OtherLights.SpotAttenuation(GetCosine(degrees), angles);
    Print($"{degrees:F2}度 {value:F2}");
}

static void ShowMap(string name, params Light[] lights)
{
    IEnumerable<string> map = OtherLights.MakeIndexMap(lights)
        .Select(index => FormattableString.Invariant($"{index}"));
    Console.WriteLine($"{name} {string.Join(" ", map)}");
}

static void ShowObject(string name, int[] map, params int[] candidates)
{
    List<int> indices = OtherLights.GetObjectLights(candidates, map);
    Console.WriteLine($"{name} [{string.Join(" ", indices)}]");
}

// 小数点や負の符号が、環境で変わらないように表示する
static void Print(FormattableString text) =>
    Console.WriteLine(FormattableString.Invariant(text));

enum LightType { Directional, Point, Spot }
record Light(LightType Type, bool IsBaked = false);

static class OtherLights
{
    const int MaxOtherLights = 64, MaxLightsPerObject = 8;

    // inner と outer は、端から反対の端までの度。内積 × X ＋ Y で使う
    public static Vector2 GetSpotAngles(float inner, float outer)
    {
        // TODO: 下限を付けたコサインの差から、数え直す値を作る
        return new Vector2(0, 1);
    }

    public static float SpotAttenuation(float cosine, Vector2 angles)
    {
        // TODO: 内積を数え直し、0〜1 に収めて二乗する
        return cosine;
    }

    // カリング結果の番号から、近くの光の表の番号へ。表になければ −1
    public static int[] MakeIndexMap(Light[] lights)
    {
        int[] map = new int[lights.Length];
        // TODO: 再生中に計算する点光源とスポットライトへ、順に番号を振る
        return map;
    }

    // candidates は、Unity が物に関連付けた、カリング結果の番号
    public static List<int> GetObjectLights(int[] candidates, int[] map)
    {
        List<int> result = new List<int>();
        // TODO: 表の番号に直し、−1 を除いて、8 個まで入れる
        return result;
    }
}

// Unity の型の代わりに、ここだけの小さな型を用意しています。
record struct Vector2(float X, float Y);
