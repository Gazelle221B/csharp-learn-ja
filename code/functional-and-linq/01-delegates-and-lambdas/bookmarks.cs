var a = MakeBookmark(8);
var b = MakeBookmark(8);

int before = a.Read();
Func<int> later = a.Read;
a.Move(23);
Console.WriteLine($"控え {before} / A {later()} / B {b.Read()}");

static (Action<int> Move, Func<int> Read) MakeBookmark(int page)
{
    return (next => page = next, () => page);
}
