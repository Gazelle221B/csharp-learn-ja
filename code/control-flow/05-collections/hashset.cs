// HashSet<T>: 重複を許さない集まり。「入っているか」の判定が速い。
var tags = new HashSet<string>();
Console.WriteLine(tags.Add("c#"));      // true: 新しく追加できた
Console.WriteLine(tags.Add("dotnet"));  // true
Console.WriteLine(tags.Add("c#"));      // false: すでにあるので追加されない

Console.WriteLine($"件数: {tags.Count}");
Console.WriteLine($"dotnet を含むか: {tags.Contains("dotnet")}");

// 集合の演算。
var a = new HashSet<int> { 1, 2, 3, 4 };
var b = new HashSet<int> { 3, 4, 5 };

var union = new HashSet<int>(a);
union.UnionWith(b);          // 和集合
var common = new HashSet<int>(a);
common.IntersectWith(b);     // 共通部分

Console.WriteLine($"和集合の件数: {union.Count}");
Console.WriteLine($"共通部分の件数: {common.Count}");
Console.WriteLine($"共通部分に 3 を含むか: {common.Contains(3)}");

// 重複を取り除く使い方: 配列から HashSet を作ると重複が消える。
int[] data = { 3, 1, 3, 2, 1, 3 };
var unique = new HashSet<int>(data);
Console.WriteLine($"{data.Length} 個の値から重複を除くと {unique.Count} 個");
