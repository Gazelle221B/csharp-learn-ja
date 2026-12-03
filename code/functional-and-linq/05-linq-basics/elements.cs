int[] numbers = [4, 9, 15, 22, 30];

// First: 最初の要素。条件も渡せる
Console.WriteLine(numbers.First());
Console.WriteLine(numbers.First(n => n > 10));

// 見つからないとき、First は例外。FirstOrDefault は既定値(int なら 0)
Console.WriteLine(numbers.FirstOrDefault(n => n > 100));
Console.WriteLine(numbers.FirstOrDefault(n => n > 100, -1)); // 既定値を指定できる

try
{
    numbers.First(n => n > 100);
}
catch (InvalidOperationException e)
{
    Console.WriteLine($"例外: {e.Message}");
}

// 参照型だと既定値は null
string[] names = ["ann", "bob"];
string? found = names.FirstOrDefault(s => s.StartsWith('z'));
Console.WriteLine(found is null ? "見つからない" : found);

// Any: 1 つでも満たす / All: すべて満たす
Console.WriteLine(numbers.Any(n => n > 25));
Console.WriteLine(numbers.All(n => n > 5));
Console.WriteLine(Array.Empty<int>().Any()); // 空かどうかの判定にも使える
