// 確かめる側(書き換えない)。受け取った絵は keep に入れて持ち続け、
// ReferenceEquals で、同じ絵そのものが返ったかを確かめる
var cache = new PictureCache();
var keep = new List<Picture>();
keep.Add(cache.Get("森"));
Console.WriteLine($"  Load の絵そのもの: {cache.IsLastLoaded(keep[0])}");
keep.Add(cache.Get("森"));
Console.WriteLine($"  同じ絵: {ReferenceEquals(keep[0], keep[1])}");
keep.Add(cache.Get("海"));
cache.Forget("森");
keep.Add(cache.Get("森"));
Console.WriteLine($"  Load の絵そのもの: {cache.IsLastLoaded(keep[3])}");
Console.WriteLine($"  古い森と同じ: {ReferenceEquals(keep[0], keep[3])}");
keep.Add(cache.Get("森"));
Console.WriteLine($"  新しい森と同じ: {ReferenceEquals(keep[3], keep[4])}");
cache.Forget("空");
keep.Add(cache.Get("海"));
Console.WriteLine($"  前の海と同じ: {ReferenceEquals(keep[2], keep[5])}");
Console.WriteLine($"読み込んだ回数: {cache.Loads}");

class PictureCache
{
    readonly Dictionary<string, WeakReference<Picture>> _shelf = new();
    // 最後に Load で作った絵(書き換えない)。弱く指すだけなので、GC が片付けるのを止めない
    WeakReference<Picture>? _lastLoaded;

    public int Loads { get; private set; }

    public Picture Get(string name)
    {
        if (_shelf.TryGetValue(name, out var weak) && weak.TryGetTarget(out Picture? kept))
        {
            Console.WriteLine($"使い回す: {name}");
            return kept;
        }
        Console.WriteLine($"読み込む: {name}");
        Picture picture = Load(name);
        _shelf[name] = new WeakReference<Picture>(picture);
        return picture;
    }

    // 絵を読み込む(書き換えない)。時間のかかる仕事の代わり
    Picture Load(string name)
    {
        Loads++;
        var picture = new Picture(name);
        _lastLoaded = new WeakReference<Picture>(picture);
        return picture;
    }

    // 受け取った絵が、最後に Load で作った絵そのものかを答える(書き換えない)
    public bool IsLastLoaded(Picture picture) =>
        _lastLoaded is not null && _lastLoaded.TryGetTarget(out Picture? loaded)
        && ReferenceEquals(loaded, picture);

    // GC が絵を片付けた後と同じ様子を、確かめる側が作るための入口(書き換えない)
    public void Forget(string name)
    {
        if (_shelf.TryGetValue(name, out var weak))
        {
            weak.SetTarget(null!);
        }
    }
}

record Picture(string Name);
