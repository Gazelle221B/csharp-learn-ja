Counter c = new Counter();
c.Increment();
c.Increment();
Console.WriteLine(c.Count);

// TODO 2: すぐ上の 1 行を消し、下の 5 行のコメントを外す
// Console.WriteLine(c.Describe());
// c.Reset();
// Console.WriteLine(c.Describe());
// c.Increment();
// Console.WriteLine(c.Describe());

// ツールが作った側(書き換えない)
partial class Counter
{
    public int Count { get; private set; }

    public void Increment() => Count++;
}

// TODO 1: もう 1 つの宣言を書き、Describe と Reset を足す
