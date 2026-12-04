// 標準ライブラリのコレクションは、ほとんどがジェネリック
List<string> names = ["花子", "太郎"];
names.Add("次郎");
Console.WriteLine(names.Count);

Dictionary<string, int> stock = new() { ["りんご"] = 3, ["みかん"] = 5 };
Console.WriteLine(stock["みかん"]);

// 要素の型で T が決まるので、どちらも Array.Sort と書ける
int[] numbers = [4, 9, 2];
Array.Sort(numbers);
Console.WriteLine(numbers[0]);

string[] labels = ["B", "A", "C"];
Array.Sort(labels);
Console.WriteLine(labels[0]);
