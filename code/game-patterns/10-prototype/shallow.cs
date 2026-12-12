// 見本に飾り(Items)のリストを持たせました。with で写すと、リストは写されず、同じリストを指します。
// 1 つの写しにマフラーを足すと、見本にも、もう 1 つの写しにも、マフラーが付きます。
Snowman sample = new Snowman("帽子つき", 2, 0, new List<string> { "バケツの帽子" });
Snowman first = sample with { X = 2 };
Snowman second = sample with { X = 5 };

second.Items.Add("マフラー");

Show(sample);
Show(first);
Show(second);
Console.WriteLine($"見本と左の写しは同じリストを指す: {sample.Items == first.Items}");

void Show(Snowman snowman) =>
    Console.WriteLine($"{snowman.Name} 位置 {snowman.X}: {string.Join("・", snowman.Items)}");

record Snowman(string Name, int Size, int X, List<string> Items);
