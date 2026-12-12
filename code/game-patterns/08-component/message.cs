// 部品どうしは、持ち主の Send で知らせを送り合います。Send は、持ち主の部品全員の Receive を順に呼びます。
// 歩く部品は「ぶつかった」と知らせるだけで、誰が聞いているかを知りません。
List<Thing> things = new List<Thing>
{
    new Thing("柵", 0, new Look('#')),
    new Thing("柵", 7, new Look('#')),
    new Thing("犬", 2, new KeyInput("aaa.."), new Walk(), new Look('D'), new Voice("ワン", "ぶつかった")),
    new Thing("ヒツジ", 4, new Wander(), new Walk(), new Look('S'), new Voice("メェ", "向きを変えた")),
};

for (int frame = 1; frame <= 5; frame++)
{
    Ranch ranch = new Ranch(frame);
    foreach (Thing thing in things)
    {
        thing.Update(ranch);
    }
    Console.WriteLine($"{frame}: {ranch.Draw()}{ranch.Sounds}");
}

class Ranch
{
    public Ranch(int frame) => Frame = frame;
    public int Frame { get; }
    public char[] Field { get; } = new char[] { '.', '.', '.', '.', '.', '.', '.', '.' };
    public string Sounds { get; set; } = "";
    public string Draw() => string.Join("", Field);
}

class Thing
{
    readonly List<IPart> parts;

    public Thing(string name, int position, params IPart[] parts)
    {
        Name = name;
        Position = position;
        this.parts = new List<IPart>(parts);
    }

    public string Name { get; }
    public int Position { get; set; }
    public int Step { get; set; }

    public void Update(Ranch ranch)
    {
        foreach (IPart part in parts)
        {
            part.Update(this, ranch);
        }
    }

    // 知らせを、自分の部品の全員に渡します(送った部品自身にも届きます)。
    public void Send(string message, Ranch ranch)
    {
        foreach (IPart part in parts)
        {
            part.Receive(this, message, ranch);
        }
    }
}

interface IPart
{
    void Update(Thing owner, Ranch ranch);
    void Receive(Thing owner, string message, Ranch ranch);
}

class KeyInput : IPart
{
    readonly string keys;
    public KeyInput(string keys) => this.keys = keys;

    public void Update(Thing owner, Ranch ranch)
    {
        char key = keys[ranch.Frame - 1];
        owner.Step = key == 'a' ? -1 : key == 'd' ? 1 : 0;
    }

    public void Receive(Thing owner, string message, Ranch ranch) { }
}

// ぶつかったと聞いたら向きを変え、「向きを変えた」と知らせる
class Wander : IPart
{
    public void Update(Thing owner, Ranch ranch)
    {
        if (owner.Step == 0) owner.Step = 1;
    }

    public void Receive(Thing owner, string message, Ranch ranch)
    {
        if (message != "ぶつかった") return;
        owner.Step = -owner.Step;
        owner.Send("向きを変えた", ranch);
    }
}

class Walk : IPart
{
    public void Update(Thing owner, Ranch ranch)
    {
        int next = owner.Position + owner.Step;
        if (owner.Step != 0 && (next < 1 || next > 6)) owner.Send("ぶつかった", ranch);
        else owner.Position = next;
    }

    public void Receive(Thing owner, string message, Ranch ranch) { }
}

class Look : IPart
{
    readonly char mark;
    public Look(char mark) => this.mark = mark;
    public void Update(Thing owner, Ranch ranch) => ranch.Field[owner.Position] = mark;
    public void Receive(Thing owner, string message, Ranch ranch) { }
}

// 決まった知らせを聞いたら鳴く。どの部品が送ったかは知らない。
class Voice : IPart
{
    readonly string sound;
    readonly string when;

    public Voice(string sound, string when)
    {
        this.sound = sound;
        this.when = when;
    }

    public void Update(Thing owner, Ranch ranch) { }

    public void Receive(Thing owner, string message, Ranch ranch)
    {
        if (message == when) ranch.Sounds += $"  {owner.Name}「{sound}」";
    }
}
