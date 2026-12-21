object a = 5;
object b = 5;
Console.WriteLine(a == b);        // 同じ箱かを比べる
Console.WriteLine(a.Equals(b));   // 中身を比べる

var counter = new Counter();
IStep step = counter;             // ここで写しが箱に入る
step.Step();
step.Step();
Console.WriteLine(counter.Count);
Console.WriteLine(((Counter)step).Count);

interface IStep
{
    void Step();
}

struct Counter : IStep
{
    public int Count;
    public void Step() => Count++;
}
