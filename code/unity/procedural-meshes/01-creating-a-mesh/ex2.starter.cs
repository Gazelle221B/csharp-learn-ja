string[] names = { "位置", "法線", "接線", "UV" };

// 頂点一つで、それぞれの項目が使うバイト数
// TODO: 位置と法線は float が三つずつ、接線と UV は 16 ビットの小数
int[] sizes = { 1, 1, 1, 1 };

Console.WriteLine($"頂点一つ {sizes.Sum()} バイト");
Console.WriteLine("[一列にまとめる]");
for (int i = 0; i < 4; i++)
    Console.WriteLine(
        $"頂点 2 の{names[i]} {GetSingleOffset(sizes, 2, i)}");

Console.WriteLine("[四列に分ける]");
for (int i = 0; i < 4; i++)
    Console.WriteLine(
        $"{names[i]}の列、頂点 2 は {GetMultiOffset(sizes, 2, i)}");

// 頂点四つぶんの場所で、別の項目と同じバイトを使っていないか調べる
HashSet<int> used = new HashSet<int>();
for (int vertex = 0; vertex < 4; vertex++)
    for (int i = 0; i < 4; i++)
        for (int b = 0; b < sizes[i]; b++)
            used.Add(GetSingleOffset(sizes, vertex, i) + b);
Console.WriteLine($"一列で使う場所 {used.Count}");

// 頂点 0 の項目をすべて並べてから、頂点 1 の項目へ進む
static int GetSingleOffset(int[] sizes, int vertex, int attribute)
{
    // TODO: 前の頂点の全項目と、同じ頂点の前の項目を飛ばす
    return 0;
}

// 一つの列には、同じ項目だけが頂点の順に並ぶ
static int GetMultiOffset(int[] sizes, int vertex, int attribute)
{
    // TODO: その項目の列の中で、前の頂点のぶんを飛ばす
    return 0;
}
