int[] data = { 4, 8, 15, 16, 23, 42, 8, 4, 15, 4 };

// TODO: HashSet<int> を使って、data に含まれる「異なる値の個数」を数えて表示する
//   期待される形: 異なる値は 6 個
//   さらに、スプレッド .. を使って、data の先頭に -1 を足した新しい配列
//   extended を作る(要素数と中身の表示は、下に書いてある)

int[] extended = [];
Console.WriteLine($"extended は {extended.Length} 個");
Console.WriteLine(string.Join(" ", extended));
