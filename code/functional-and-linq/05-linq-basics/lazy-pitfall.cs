// Where や Select は、その場では実行されず「処理の手順」だけを持つ
var data = new List<int> { 1, 2, 3 };
var query = data.Where(n => n > 1);

data.Add(10); // query を作った後で元データを変更した
Console.WriteLine(string.Join(",", query)); // 列挙した時点の中身で計算される

// ToList() で、その時点の結果を確定させる
var snapshot = data.Where(n => n > 1).ToList();
data.Add(20);
Console.WriteLine(string.Join(",", snapshot));
Console.WriteLine(string.Join(",", query));
