// 確かめる側(書き換えない)。受け取った絵は keep に入れて持ち続ける
var cache = new PictureCache();
var keep = new List<Picture>();
keep.Add(cache.Get("森"));
keep.Add(cache.Get("森"));
keep.Add(cache.Get("海"));
cache.Forget("森");
keep.Add(cache.Get("森"));
keep.Add(cache.Get("森"));
cache.Forget("空");
keep.Add(cache.Get("海"));
Console.WriteLine($"読み込んだ回数: {cache.Loads}");

class PictureCache
{
    readonly Dictionary<string, WeakReference<Picture>> _shelf = new();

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
        return new Picture(name);
    }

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
