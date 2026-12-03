int[] numbers = [3, 1, 3, 2, 1, 5, 4, 5];

// Distinct: 重複を取り除く(最初に現れた順)
Console.WriteLine(string.Join(",", numbers.Distinct()));

// Take / Skip: 先頭の n 個、先頭の n 個を飛ばした残り
Console.WriteLine(string.Join(",", numbers.Take(3)));
Console.WriteLine(string.Join(",", numbers.Skip(5)));

// ページ分け: 1 ページ 3 件として 2 ページ目
int pageSize = 3;
int page = 2;
var pageItems = numbers.Skip((page - 1) * pageSize).Take(pageSize);
Console.WriteLine(string.Join(",", pageItems));

// ToList / ToArray: 結果を List や配列として確定させる
List<int> list = numbers.Where(n => n > 2).ToList();
int[] array = numbers.Distinct().OrderBy(n => n).ToArray();
list.Add(100); // List なので追加できる
Console.WriteLine(list.Count);
Console.WriteLine(array.Length);
