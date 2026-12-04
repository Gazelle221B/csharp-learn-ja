// コレクション式 [ ... ] は、配列・List など、いろいろなコレクションを同じ形で作る。
int[] array = [1, 2, 3];
List<int> list = [1, 2, 3];
HashSet<int> set = [1, 2, 2, 3];       // 重複は取り除かれる
Console.WriteLine($"{array.Length} {list.Count} {set.Count}");

// 空のコレクション。
List<string> empty = [];
Console.WriteLine($"空の件数: {empty.Count}");

// スプレッド ..: 別のコレクションの要素をその場で展開して取り込む。
int[] first = [1, 2, 3];
int[] second = [10, 20];
int[] all = [0, ..first, 99, ..second];
Console.WriteLine(string.Join(", ", all));

// 既存の List に足した新しい List を作る。
List<string> basic = ["パン", "牛乳"];
List<string> party = [..basic, "ケーキ", "ジュース"];
Console.WriteLine(string.Join(", ", party));
Console.WriteLine($"元の件数: {basic.Count}、新しい件数: {party.Count}");
