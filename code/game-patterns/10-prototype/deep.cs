// 写すメソッド Copy を自分で書きます。リストも新しく作って中身を写すので、写しは見本と別のリストを持ちます。
Snowman sample = new Snowman("帽子つき", 2, 0, new List<string> { "バケツの帽子" });
Snowman first = sample.Copy(2);
Snowman second = sample.Copy(5);

second.Items.Add("マフラー");

Show(sample);
Show(first);
Show(second);
Console.WriteLine($"見本と左の写しは同じリストを指す: {sample.Items == first.Items}");

void Show(Snowman snowman) =>
    Console.WriteLine($"{snowman.Name} 位置 {snowman.X}: {string.Join("・", snowman.Items)}");

record Snowman(string Name, int Size, int X, List<string> Items)
{
    // 位置を変えた写しを作ります。リストは new List<string>(Items) で、中身ごと新しく作ります。
    public Snowman Copy(int x) => this with { X = x, Items = new List<string>(Items) };
}
