// 分け合う物を書き換えると、同じ物を指す魚みんなが変わってしまいます。
// 2 匹目のメダカだけが、病気で白くなったとします。

// 書き換えられる種類 OpenKind で、種類の色を変えた場合
OpenKind openMedaka = new OpenKind("メダカ", "茶");
OpenKind openGoldfish = new OpenKind("金魚", "赤");
OpenFish[] first = { new OpenFish(openMedaka), new OpenFish(openMedaka), new OpenFish(openGoldfish) };
first[1].Kind.Color = "白"; // 2 匹目のつもりで、分け合う種類を書き換えた
Console.WriteLine("分け合う種類の色を変えると");
for (int i = 0; i < first.Length; i++)
{
    Console.WriteLine($"  {i + 1} 匹目 {first[i].Kind.Name} {first[i].Kind.Color}");
}

// 種類は読むだけにして、1 匹ずつ違う値は魚の側に持たせた場合
FishKind medaka = new FishKind("メダカ", "茶");
FishKind goldfish = new FishKind("金魚", "赤");
Fish[] second = { new Fish(medaka), new Fish(medaka), new Fish(goldfish) };
second[1].Pale = true; // 2 匹目だけの値を変える
Console.WriteLine("魚の値を変えると");
for (int i = 0; i < second.Length; i++)
{
    Console.WriteLine($"  {i + 1} 匹目 {second[i].Kind.Name} {second[i].Color}");
}

// 色に set がある種類。分け合っているのに、だれでも書き換えられます。
class OpenKind
{
    public OpenKind(string name, string color)
    {
        Name = name;
        Color = color;
    }

    public string Name { get; }
    public string Color { get; set; }
}

class OpenFish
{
    public OpenFish(OpenKind kind) => Kind = kind;
    public OpenKind Kind { get; }
}

// get だけの種類。Kind.Color = "白" と書くと、コンパイルのときに止まります。
class FishKind
{
    public FishKind(string name, string color)
    {
        Name = name;
        Color = color;
    }

    public string Name { get; }
    public string Color { get; }
}

class Fish
{
    public Fish(FishKind kind) => Kind = kind;
    public FishKind Kind { get; }
    public bool Pale { get; set; } // 自分だけの値: 病気で白いか

    public string Color => Pale ? "白" : Kind.Color;
}
