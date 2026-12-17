Console.WriteLine(FirstOr([7, 2, 3], -1));
Console.WriteLine(FirstOr([0], -1));            // 先頭が 0 でも、空ではない
Console.WriteLine(FirstOr(new List<int>(), -1));
// TODO 2: 型を問わず使えるようにしたら、下の 2 行のコメントを外す
// Console.WriteLine(FirstOr(["x", "y"], "なし"));
// Console.WriteLine(FirstOr(new List<string>(), "なし"));

// list の先頭を返す。list が空なら fallback を返す
// TODO 1: ジェネリックメソッドにして、空でないときは先頭を返す
int FirstOr(List<int> list, int fallback)
{
    return fallback;
}
