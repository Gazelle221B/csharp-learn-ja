const LightType Sun = LightType.Directional, Lamp = LightType.Point;
const LightType Torch = LightType.Spot;
const uint A = 0b01, B = 0b10, Both = 0b11, Last = 1u << 31;

Console.WriteLine("[共通の印があるか]");
ShowCommon("カメラ01 物A01", A, A);
ShowCommon("カメラ01 物B10", A, B);
ShowCommon("カメラ01 物C11", A, Both);
ShowCommon("カメラ11 物B10", Both, B);
ShowCommon("印なし", 0, Both);
ShowCommon("32番目どうし", Last, Last | A);

Console.WriteLine("[光の印を分けて渡す]");
foreach (uint mask in new[] { A, 0x00018000u, Last | A, uint.MaxValue })
    ShowEncoded(mask);

Light red = new Light("赤", Lamp, A), blue = new Light("青", Lamp, B);
Light white = new Light("白", Lamp, Both), sun = new Light("太陽", Sun, B);
Light orange = new Light("橙", Torch, B);
Light[] lights = [red, sun, blue, white, orange];
Camera left = new Camera(A, true), right = new Camera(B, true);
Console.WriteLine("[近くの光の番号]");
ShowMap("左カメラ01", lights, left);
ShowMap("右カメラ10", lights, right);
ShowMap("右 Mask Lightsオフ", lights, right with { MaskLights = false });

Console.WriteLine("[物に届く光]");
Show("左 物11", left, Both, lights);
Show("右 物11", right, Both, lights);
Show("右 物01", right, A, lights);
Camera open = new Camera(A, false);
Show("オフ 物11", open, Both, lights);
Show("オフ 物01", open, A, lights);
Show("オフ 物10", open, B, lights);

static void ShowCommon(string name, uint a, uint b) => Console.WriteLine(
    $"{name} {(RenderingLayers.HasCommon(a, b) ? "ある" : "ない")}");

static void ShowEncoded(uint mask)
{
    Vector2 encoded = RenderingLayers.Encode(mask);
    uint decoded = RenderingLayers.Decode(encoded);
    Console.WriteLine($"{mask:X8} 戻す{decoded:X8}");
    Console.WriteLine(FormattableString.Invariant(
        $" {encoded.X:F0} {encoded.Y:F0}"));
}

static void ShowMap(string name, Light[] lights, Camera camera)
{
    IEnumerable<string> map = RenderingLayers.MakeIndexMap(lights, camera)
        .Select(index => FormattableString.Invariant($"{index}"));
    Console.WriteLine($"{name}\n {string.Join(" ", map)}");
}

static void Show(string name, Camera camera, uint mask, Light[] lights)
{
    bool visible = RenderingLayers.HasCommon(camera.Mask, mask);
    List<string> reached =
        RenderingLayers.GetLights(lights, camera, mask);
    Console.WriteLine($"{name} {(visible ? "映る" : "映らない")}");
    Console.WriteLine($" 光[{string.Join(" ", reached)}]");
}

enum LightType { Directional, Point, Spot }
record Light(string Name, LightType Type, uint Mask);
record Camera(uint Mask, bool MaskLights);

static class RenderingLayers
{
    // 印は、32 個のスイッチを一つの整数へしまったもの
    public static bool HasCommon(uint a, uint b)
    {
        return (a & b) != 0;
    }

    // 下の 16 桁を X、上の 16 桁を Y へ入れる
    public static Vector2 Encode(uint mask)
    {
        return new Vector2(mask & 0xFFFF, mask >> 16);
    }

    public static uint Decode(Vector2 encoded)
    {
        return (uint)encoded.X | (uint)encoded.Y << 16;
    }

    static bool IsUsed(Light light, Camera camera)
    {
        return !camera.MaskLights || HasCommon(light.Mask, camera.Mask);
    }

    // カリング結果の番号から、近くの光の表の番号へ。表になければ −1
    public static int[] MakeIndexMap(Light[] lights, Camera camera)
    {
        int[] map = new int[lights.Length];
        int count = 0;
        for (int i = 0; i < lights.Length; i++)
        {
            bool isOther = lights[i].Type != LightType.Directional;
            map[i] = isOther && IsUsed(lights[i], camera) ? count++ : -1;
        }
        return map;
    }

    // 物に届く光の名前。objectMask は、物の印
    public static List<string> GetLights(Light[] lights, Camera camera,
        uint objectMask)
    {
        List<string> names = new List<string>();
        foreach (Light light in lights)
            if (IsUsed(light, camera) && HasCommon(light.Mask, objectMask))
                names.Add(light.Name);
        return names;
    }
}

// Unity の型の代わりに、ここだけの小さな型を用意しています。
record struct Vector2(float X, float Y);
