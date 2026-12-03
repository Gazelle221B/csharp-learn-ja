// 標準ライブラリのコレクションは、ほとんどがジェネリック
List<string> names = ["花子", "太郎"];
names.Add("次郎");
Console.WriteLine(names.Count);

Dictionary<string, int> stock = new() { ["りんご"] = 3, ["みかん"] = 5 };
Console.WriteLine(stock["みかん"]);

// ジェネリックメソッドも多い。ここでは T が int に推論される
int[] numbers = [4, 9, 2];
Console.WriteLine(numbers.Max());

// Func<引数の型, 戻り値の型> は、ジェネリックなデリゲート型
Func<int, int> twice = x => x * 2;
Console.WriteLine(twice(21));

// Nullable<int> を表す int? も、ジェネリック型 Nullable<T> の別の書き方
int? maybe = null;
Console.WriteLine(maybe.HasValue);
