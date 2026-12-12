// 帽子つきの見本から 2 つ写し、右の写しにだけ手袋を足します。Copy が飾りのリストも写すようにします。TODO を書いてください。
Snowman sample = new Snowman("帽子つき", 2, 0, new List<string> { "バケツの帽子", "にんじんの鼻" });
Snowman left = sample.Copy(1);
Snowman right = sample.Copy(6);

right.Items.Add("手袋");

Show(sample);
Show(left);
Show(right);

void Show(Snowman snowman) =>
    Console.WriteLine($"{snowman.Name} 位置 {snowman.X}: {string.Join("・", snowman.Items)}");

record Snowman(string Name, int Size, int X, List<string> Items)
{
    // TODO: 飾りのリストも new List<string>(Items) で新しく作って写す
    public Snowman Copy(int x) => this with { X = x };
}
