// 見本の雪だるまを写したつもりで、別の変数に代入しました。
// クラスは参照型なので、代入で増えるのは「指す矢印」だけで、雪だるまは 1 つのままです。
Snowman sample = new Snowman("見本", 2);
Snowman copy = sample;
copy.Name = "1 号";
copy.Size = 3;

Console.WriteLine($"見本: {sample.Name} {sample.Size} 段");
Console.WriteLine($"写し: {copy.Name} {copy.Size} 段");
Console.WriteLine($"同じオブジェクトを指している: {sample == copy}");

class Snowman
{
    public Snowman(string name, int size)
    {
        Name = name;
        Size = size;
    }

    public string Name { get; set; }
    public int Size { get; set; } // 雪玉を何段重ねるか
}
