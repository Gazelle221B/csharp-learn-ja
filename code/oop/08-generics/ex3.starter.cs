Console.WriteLine(Smaller(7, 3));
Console.WriteLine(Smaller(9, 10));
// TODO 2: 型を問わず使えるようにしたら、下の 3 行のコメントを外す
// Console.WriteLine(Smaller("pear", "apple"));
// Console.WriteLine(Smaller("fig", "kiwi"));
// Console.WriteLine(Smaller(2.5, 4.5));

// TODO 1: 比べられる型だけに限定したジェネリックメソッドにする
int Smaller(int a, int b)
{
    return a < b ? a : b;
}
