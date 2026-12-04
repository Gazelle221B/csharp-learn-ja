// extension ブロックでは、型そのものに static メンバーを足すこともできる
Console.WriteLine(int.Squares(4).JoinToString(","));
Console.WriteLine(string.Dash);

// ジェネリックな受け手: List<T> すべてに足す
var empty = new List<int>();
var some = new List<string> { "x" };
Console.WriteLine(empty.IsEmpty);
Console.WriteLine(some.IsEmpty);

static class Extensions
{
    // 受け手に名前を付けない extension(int) は、static メンバー用
    extension(int)
    {
        public static List<int> Squares(int count)
        {
            var squares = new List<int>();
            for (int i = 1; i <= count; i++)
            {
                squares.Add(i * i);
            }
            return squares;
        }
    }

    extension(string)
    {
        public static string Dash => "----";
    }

    extension<T>(List<T> list)
    {
        public bool IsEmpty => list.Count == 0;
    }

    extension<T>(IEnumerable<T> source)
    {
        public string JoinToString(string separator) => string.Join(separator, source);
    }
}
