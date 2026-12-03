int a = 1, b = 2;
Swap(ref a, ref b);
Console.WriteLine($"{a} {b}");

string x = "左", y = "右";
Swap(ref x, ref y);
Console.WriteLine($"{x} {y}");

// 型引数は引数から推論されるので、普通は書かなくてよい
Console.WriteLine(Last([10, 20, 30]));
Console.WriteLine(Last(["あ", "い"]));

// 明示的に書くこともできる
Console.WriteLine(Last<double>([1.5, 2.5]));

void Swap<T>(ref T left, ref T right)
{
    T temp = left;
    left = right;
    right = temp;
}

T Last<T>(List<T> items) => items[^1];
