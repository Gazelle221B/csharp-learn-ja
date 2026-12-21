WeakReference<string> weak = Remember();
Console.WriteLine($"Collect 前: {HasPicture(weak)}");

// 勧める使い方ではありません。片付けられる様子を見るためだけに呼びます
GC.Collect();
Console.WriteLine($"Collect 後: {HasPicture(weak)}");

static WeakReference<string> Remember()
{
    // 絵の代わりの長い文字列。このメソッドを抜けると、強く指す変数がなくなる
    string picture = new string('森', 1_000);
    return new WeakReference<string>(picture);
}

// 取り出した絵は、このメソッドを抜けると、どの変数からも指されない
static bool HasPicture(WeakReference<string> weak) => weak.TryGetTarget(out _);
