const int Width = 100, Height = 50;

// 画面の位置と、水面の法線の X・Y
Show("深い所", 0.301f, 0.499f, 0.4f, -0.2f);
Show("球の手前で止める", 0.541f, 0.499f, 0.4f, 0.2f);
Show("浅い所", 0.301f, 0.249f, -0.4f, 0.2f);
Show("深い所から浅い所へ", 0.301f, 0.301f, 0.4f, -0.2f);
Show("水から出た球", 0.601f, 0.499f, 0.4f, 0.2f);

static void Show(string name, float u, float v, float nx, float ny)
{
    // w は、遠い水面ほどずれを小さくするための数
    const float surfaceDepth = 5f, w = 5f, strength = 0.25f;
    Console.WriteLine($"[{name}]");
    // TODO: 法線に strength を掛け、縦だけ画面の幅 / 高さを掛け、w で割る
    float offsetX = 0f;
    float offsetY = 0f;

    float firstU = Align(u + offsetX, Width);
    float firstV = Align(v + offsetY, Height);
    float difference = ReadDepth(firstU, firstV) - surfaceDepth;
    // TODO: difference を 0〜1 に収めた倍率で、ずれを弱める
    // TODO: 弱めた位置を画素の中央へそろえ、奥行きを読み直す
    // TODO: 水中の長さは、0 より小さくしない
    float factor = 1f;
    float lastU = firstU;
    float lastV = firstV;
    float length = difference;
    Console.WriteLine($"最初の位置 {Round(firstU)} {Round(firstV)}");
    Console.WriteLine($"奥行きの差 {Round(difference)}");
    Console.WriteLine($"ずれの倍率 {Round(factor)}");
    Console.WriteLine($"最後の位置 {Round(lastU)} {Round(lastV)}");
    Console.WriteLine($"水中の長さ {Round(length)}");

    float3 below = GetColorBelow(ReadColor(lastU, lastV), length);
    Console.WriteLine($"水中の色 {Format(below)}");
    Console.WriteLine($"届く色 {Format(GetTransmitted(below, 0.25f))}");
}

// 一画素の中央へそろえる。size は、その方向の画素数
static float Align(float position, int size)
{
    // TODO: 画素の番号に直し、その画素の中央を 0〜1 の位置へ戻す
    return position;
}

// 背景に、霧の密度 0.15 で水の色を混ぜる
static float3 GetColorBelow(float3 background, float length)
{
    float3 water = new float3(0.1f, 0.3f, 0.5f);
    float visibility = MathF.Pow(2f, -0.15f * length);
    return new float3(
        water.x + (background.x - water.x) * visibility,
        water.y + (background.y - water.y) * visibility,
        water.z + (background.z - water.z) * visibility);
}

// 水面の不透明さ alpha の分を除き、水の中から届く色を返す
static float3 GetTransmitted(float3 color, float alpha)
{
    // TODO: 水面が隠さない割合を、三つの色へ掛ける
    return color;
}

// 右側に水面より手前の球、下側に浅い底、残りに深い底がある画面
static float ReadDepth(float u, float v) =>
    u > 0.55f ? 4f : v < 0.3f ? 5.5f : 9f;

static float3 ReadColor(float u, float v) =>
    u > 0.55f ? new float3(0.9f, 0.2f, 0.1f)
    : v < 0.3f ? new float3(0.8f, 0.7f, 0.4f)
    : new float3(0.8f, 0.6f, 0.2f);

static string Format(float3 v) => $"{Round(v.x)} {Round(v.y)} {Round(v.z)}";

// 0 に負の符号が付いても、同じ 0 として表示する
static string Round(float value) => FormattableString.Invariant(
    $"{(MathF.Abs(value) < 0.00001f ? 0f : value):F3}");

// Unity の型の代わりに、ここだけの小さな型を用意しています。
struct float3
{
    public float x, y, z;

    public float3(float x, float y, float z)
    {
        this.x = x;
        this.y = y;
        this.z = z;
    }
}
