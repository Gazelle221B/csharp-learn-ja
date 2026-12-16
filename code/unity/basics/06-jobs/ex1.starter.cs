// 子の番号 0 〜 4 と、付ける向きの対応です。
string[] directions = { "上", "右", "左", "前", "後ろ" };

// レベル 2 の 25 個のうち、4 個だけを調べる
foreach (int i in new[] { 4, 5, 13, 24 })
{
    // TODO: 親の番号と、その親の中で何番目の子かを求める
    int parentIndex = 0;
    int childIndex = 0;

    Console.WriteLine($"部品 {i}: 親 {parentIndex} の{directions[childIndex]}");
}
