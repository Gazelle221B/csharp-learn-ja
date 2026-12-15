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
    // TODO: j >= 0 で、list[j] の点数が key の点数より低いあいだ、
    // list[j] を 1 つ右(j + 1)へずらし、j を 1 減らす
    list[j + 1] = key;
}

for (int i = 0; i < list.Length; i++)
{
    Console.WriteLine($"{i + 1}. {list[i].Name} {list[i].Score}");
}

record Entry(string Name, int Score);
