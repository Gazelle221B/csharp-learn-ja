// 子の番号 0 〜 4 と、付ける向きの対応です。
string[] directions = { "上", "右", "左", "前", "後ろ" };

// レベル 2 の 25 個のうち、4 個だけを調べる
foreach (int i in new[] { 4, 5, 13, 24 })
{
    // 同じ親の子が 5 つずつ続くので、商が親、余りが子の番号になる
    int parentIndex = i / 5;
    int childIndex = i % 5;

    Console.WriteLine($"部品 {i}: 親 {parentIndex} の{directions[childIndex]}");
}
