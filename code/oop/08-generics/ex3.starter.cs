Console.WriteLine(Smaller(7, 3));
// Console.WriteLine(Smaller("pear", "apple"));
// Console.WriteLine(Smaller(2.5, 4.5));

// TODO: 型引数 T を取るジェネリックメソッドにして、上の 2 行のコメントを外す。
//       T は IComparable<T> を満たす型に限定し、小さいほうを返す。
int Smaller(int a, int b)
{
    return a < b ? a : b;
}
