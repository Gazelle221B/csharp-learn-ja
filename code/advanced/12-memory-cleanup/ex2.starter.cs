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
        // TODO: 棚に弱く覚えた絵が残っていれば「使い回す: 森」と表示して返す
        // TODO: なければ「読み込む: 森」と表示し、Load で作って棚に覚え直す
        return Load(name);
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
