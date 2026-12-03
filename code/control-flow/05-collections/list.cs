// List<T>: 後から要素を増やしたり減らしたりできる配列のようなもの。
List<string> todo = new List<string>();
todo.Add("洗濯");
todo.Add("買い物");
todo.Add("掃除");
Console.WriteLine($"件数: {todo.Count}");      // 配列の Length に当たるのは Count

todo.Insert(1, "メール返信");                  // 指定位置に挿入
Console.WriteLine(string.Join(", ", todo));

todo.Remove("買い物");                          // 値を指定して削除(最初の 1 つ)
todo.RemoveAt(0);                               // 位置を指定して削除
Console.WriteLine(string.Join(", ", todo));

Console.WriteLine($"掃除を含むか: {todo.Contains("掃除")}");
Console.WriteLine($"掃除の位置: {todo.IndexOf("掃除")}");

// 要素の読み書きは配列と同じ添字。範囲外だと例外になるのも同じ。
todo[0] = "メール返信(済)";

foreach (string item in todo)
{
    Console.WriteLine($"- {item}");
}

// 数値のリストと並べ替え。
var numbers = new List<int> { 5, 2, 8, 1 };
numbers.Sort();
Console.WriteLine(string.Join(" ", numbers));
numbers.Reverse();
Console.WriteLine(string.Join(" ", numbers));
