// 番号は小さい順に並んでいない。同じ番号は 2 回出てこない。名前は 1 つ多い
int[] ids = [103, 101, 102];
string[] names = ["春", "夏", "秋", "冬"];

// TODO 1: Zip で ids と names を組にして、「103=春」の形で 1 行ずつ表示する
foreach (var id in ids)
{
    Console.WriteLine(id);
}

// TODO 2: 値がどれも ? の辞書を、Zip と ToDictionary を使って、
//         ids をキー、names を値にした辞書に作り直す
var dict = ids.ToDictionary(id => id, id => "?");

// 確かめる側(書き換えない)
Console.WriteLine(dict[102]);
Console.WriteLine(dict[103]);
Console.WriteLine(dict[101]);
Console.WriteLine($"{dict.Count} 組");
