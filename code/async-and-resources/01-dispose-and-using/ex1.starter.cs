// 確かめる側(書き換えない)。2 回目は、中にいる間に例外が起きる
Visit(false);
try
{
    Visit(true);
}
catch (InvalidOperationException)
{
    Console.WriteLine("忘れ物に気づいた");
}
Console.WriteLine("外に出た");

static void Visit(bool forgot)
{
    // TODO: door を using 文(ブロック付き)で使い、ブロックを抜けたら閉まるようにする。
    //       例外で抜けるときも閉まる
    var door = new Door();
    Console.WriteLine("中に入る");
    if (forgot) throw new InvalidOperationException("忘れ物");
}

class Door : IDisposable
{
    public Door() => Console.WriteLine("ドアを開けた");

    public void Dispose() => Console.WriteLine("ドアを閉じた");
}
