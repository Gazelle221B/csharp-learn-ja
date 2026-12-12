// 物(Thing)は、名前・みんなで使う値・部品の一覧だけを持ちます。何をするかは部品が決めます。
// 犬・ヒツジ・柵・風鈴は、同じ Thing に、違う部品を持たせて作ります。
List<Thing> things = new List<Thing>
{
    new Thing("柵", 0, new Look('#')),
    new Thing("柵", 7, new Look('#')),
    new Thing("犬", 2, new KeyInput("aaa.."), new Walk(), new Look('D')),
    new Thing("ヒツジ", 4, new Wander(), new Walk(), new Look('S')),
    new Thing("風鈴", 0, new Chime(3)),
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

// 1 フレーム分の牧場です。部品は、ここに描いたり、音を書いたりします。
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

    // どの部品からも読み書きする値です。
    public string Name { get; }
    public int Position { get; set; }
    public int Step { get; set; }
    public bool Blocked { get; set; }

    public void Update(Ranch ranch)
    {
        foreach (IPart part in parts)
        {
            part.Update(this, ranch);
        }
    }
}

interface IPart
{
    void Update(Thing owner, Ranch ranch);
}

// キーで歩く向きを決める(犬)
class KeyInput : IPart
{
    readonly string keys;
    public KeyInput(string keys) => this.keys = keys;

    public void Update(Thing owner, Ranch ranch)
    {
        char key = keys[ranch.Frame - 1];
        owner.Step = key == 'a' ? -1 : key == 'd' ? 1 : 0;
    }
}

// 自分で歩く向きを決める(ヒツジ)。前のフレームで柵にぶつかっていたら、向きを変える。
class Wander : IPart
{
    public void Update(Thing owner, Ranch ranch)
    {
        if (owner.Step == 0) owner.Step = 1;
        if (owner.Blocked) owner.Step = -owner.Step;
    }
}

// 向きの通りに 1 マス歩く。柵の判定は、ここ 1 か所だけ。
class Walk : IPart
{
    public void Update(Thing owner, Ranch ranch)
    {
        int next = owner.Position + owner.Step;
        owner.Blocked = owner.Step != 0 && (next < 1 || next > 6);
        if (!owner.Blocked) owner.Position = next;
    }
}

// 今の位置に、自分の文字を描く
class Look : IPart
{
    readonly char mark;
    public Look(char mark) => this.mark = mark;
    public void Update(Thing owner, Ranch ranch) => ranch.Field[owner.Position] = mark;
}

// 決まったフレームごとに鳴る(描く部品を持たないので、画面には出ない)
class Chime : IPart
{
    readonly int every;
    public Chime(int every) => this.every = every;

    public void Update(Thing owner, Ranch ranch)
    {
        if (ranch.Frame % every == 0) ranch.Sounds += $"  {owner.Name}「チリン」";
    }
}
