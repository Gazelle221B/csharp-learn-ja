var door = new Door();
Console.WriteLine("中に入る");
// TODO: 上の 2 行を using 文(ブロック付き)で囲んで、
//       ブロックを抜けたときにドアが閉まるようにする
Console.WriteLine("外に出た");

class Door : IDisposable
{
    public Door() => Console.WriteLine("ドアを開けた");

    public void Dispose() => Console.WriteLine("ドアを閉じた");
}
