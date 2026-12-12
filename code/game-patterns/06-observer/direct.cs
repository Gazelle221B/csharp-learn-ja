// 竿が、魚が釣れたときに反応する仕組みを全部知っていて、1 つずつ直接呼びます。
// 後から足した「釣り大会」は、竿に書き足すのを忘れています。
FishBook book = new FishBook();
Sound sound = new Sound();
Banner banner = new Banner();
Contest contest = new Contest();
Rod rod = new Rod(book, sound, banner);

rod.Catch(new Fish("フナ", 20));
rod.Catch(new Fish("コイ", 55));
Console.WriteLine($"大会の記録: {contest.Count} 匹");

record Fish(string Name, int Size);

class Rod
{
    readonly FishBook book;
    readonly Sound sound;
    readonly Banner banner;

    public Rod(FishBook book, Sound sound, Banner banner)
    {
        this.book = book;
        this.sound = sound;
        this.banner = banner;
    }

    public void Catch(Fish fish)
    {
        Console.WriteLine($"{fish.Name} {fish.Size}cm が釣れた");
        book.OnCaught(fish);
        sound.OnCaught(fish);
        banner.OnCaught(fish);
    }
}

class FishBook
{
    readonly List<string> names = new List<string>();

    public void OnCaught(Fish fish)
    {
        if (names.Contains(fish.Name)) return;
        names.Add(fish.Name);
        Console.WriteLine($"  図鑑: {fish.Name} を登録({names.Count} 種類目)");
    }
}

class Sound
{
    public void OnCaught(Fish fish) => Console.WriteLine("  音: ♪ピロン");
}

class Banner
{
    public void OnCaught(Fish fish)
    {
        if (fish.Size >= 50) Console.WriteLine($"  画面: 大物! {fish.Size}cm");
    }
}

class Contest
{
    public int Count { get; private set; }
    public void OnCaught(Fish fish) => Count++;
}
