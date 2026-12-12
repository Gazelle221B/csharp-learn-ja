// 光ったり消えたりしながら飛ぶホタル(*)を作ります。新しい部品 Blink の TODO を書いてください。
List<Thing> things = new List<Thing>
{
    new Thing("柵", 0, new Look('#')),
    new Thing("柵", 7, new Look('#')),
    new Thing("ホタル", 4, new Wander(), new Walk(), new Blink('*')),
};

for (int frame = 1; frame <= 4; frame++)
{
    Ranch ranch = new Ranch(frame);
    foreach (Thing thing in things)
    {
        thing.Update(ranch);
    }
    Console.WriteLine($"{frame}: {ranch.Draw()}  位置 {things[2].Position}");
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

// 奇数のフレームだけ、今の位置に自分の文字を描く(光ったり消えたりする)
class Blink : IPart
{
    readonly char mark;
    public Blink(char mark) => this.mark = mark;

    public void Update(Thing owner, Ranch ranch)
    {
        // TODO: ranch.Frame が奇数のときだけ、ranch.Field[owner.Position] に mark を描く
    }
}
