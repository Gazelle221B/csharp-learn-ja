// まき置き場 Woodpile は 1 つだけで、どこからでも Woodpile.Instance で届きます。
// 毎晩、見回りが 3 本運び、焚き火で 2 本、料理で 1 本使うので、数は変わらないはずです。
// 2 晩目は子ども会がキャンプファイヤーで 4 本使います。3 晩たつと、数が思っていたのと違いました。
Patrol patrol = new Patrol();
Campfire fire = new Campfire();
Kitchen kitchen = new Kitchen();
KidsClub kids = new KidsClub();
int[] expected = { 10, 6, 6 };

for (int night = 1; night <= 3; night++)
{
    Woodpile.Instance.History.Clear();
    patrol.Bring();
    fire.Burn();
    kitchen.Cook();
    if (night == 2) kids.Party();
    Console.WriteLine($"{night} 晩目: まき {Woodpile.Instance.Logs} 本(思っていた数 {expected[night - 1]})"
        + $"  {string.Join(" → ", Woodpile.Instance.History)}");
}

class Woodpile
{
    int logs = 10;

    Woodpile() { }

    public static Woodpile Instance { get; } = new Woodpile();

    // 数が変わるたびに、新しい数を記録します。誰が変えたかは分かりません。
    public List<int> History { get; } = new List<int>();

    public int Logs
    {
        get => logs;
        set
        {
            logs = value;
            History.Add(value);
        }
    }
}

class Patrol
{
    public void Bring() => Woodpile.Instance.Logs += 3;
}

class Campfire
{
    public void Burn() => Woodpile.Instance.Logs -= 2;
}

class Kitchen
{
    public void Cook() => Woodpile.Instance.Logs -= 1;
}

class KidsClub
{
    public void Party() => Woodpile.Instance.Logs = 4;
}
