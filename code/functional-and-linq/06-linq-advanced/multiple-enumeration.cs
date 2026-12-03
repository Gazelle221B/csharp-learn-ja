// 落とし穴 1: 遅延評価のクエリを何度も列挙すると、そのたびに計算し直される
int evaluated = 0;
var query = Enumerable.Range(1, 5).Select(n =>
{
    evaluated++;
    return n * n;
});

Console.WriteLine(query.Max());   // 1 回目の列挙
Console.WriteLine(query.Sum());   // 2 回目の列挙
Console.WriteLine($"ラムダ式の実行回数: {evaluated}");

// 対策: 2 回以上使うなら ToList / ToArray で確定させる
evaluated = 0;
var fixedList = Enumerable.Range(1, 5).Select(n =>
{
    evaluated++;
    return n * n;
}).ToList();
Console.WriteLine(fixedList.Count);
Console.WriteLine(fixedList.Sum());
Console.WriteLine($"ラムダ式の実行回数: {evaluated}");

// 落とし穴 2: クエリが使う変数は、列挙する時点の値が使われる
int threshold = 3;
var above = new[] { 1, 2, 3, 4, 5 }.Where(n => n > threshold);
threshold = 4;
Console.WriteLine(string.Join(",", above));
