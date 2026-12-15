// 点数の高い順に並べます。同じ点数の人は、提出した順のままにします。
Entry[] list =
{
    new("あおい", 80), new("れん", 72), new("みお", 80),
    new("そら", 65), new("ゆい", 72),
};

for (int i = 1; i < list.Length; i++)
{
    Entry key = list[i];
    int j = i - 1;
    // 「より低い」ときだけずらす。<= にすると同じ点数の人を追い越す
    while (j >= 0 && list[j].Score < key.Score)
    {
        list[j + 1] = list[j];
        j--;
    }
    list[j + 1] = key;
}

for (int i = 0; i < list.Length; i++)
{
    Console.WriteLine($"{i + 1}. {list[i].Name} {list[i].Score}");
}

record Entry(string Name, int Score);
