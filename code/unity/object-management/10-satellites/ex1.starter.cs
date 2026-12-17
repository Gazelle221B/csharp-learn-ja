Shape parent = new Shape();
ShapeInstance oldTicket = new ShapeInstance(parent);
Show("借りた直後", oldTicket);

parent.Recycle();
Show("返した後", oldTicket);

// 同じ形を、別の場所で借り直したことにする
ShapeInstance newTicket = new ShapeInstance(parent);
Show("借り直した後の前の組", oldTicket);
Show("借り直した後の新しい組", newTicket);

parent.Recycle();
Show("もう一度返した後", newTicket);
Show("三回目に借りた組", new ShapeInstance(parent));

Show("形がない組", new ShapeInstance(null));
Show("何も入れていない組", default);

static void Show(string title, ShapeInstance instance)
{
    Console.WriteLine(title);
    string result = instance.IsValid ? "親を追う" : "追うのをやめる";
    Console.WriteLine(FormattableString.Invariant(
        $"  番号 {instance.InstanceId}、{result}"));
}

// 形と、組を作った時の貸出番号を一緒に覚える
struct ShapeInstance
{
    readonly Shape? shape;
    readonly int instanceId;

    public int InstanceId => instanceId;

    public ShapeInstance(Shape? shape)
    {
        this.shape = shape;
        // TODO: 今の貸出番号を覚える。形がなければ -1 にする
        instanceId = 0;
    }

    // TODO: 形があり、その番号が覚えた番号と同じときだけ true にする
    public bool IsValid => shape != null;
}

class Shape
{
    public int InstanceId { get; private set; }

    // 工場へ返すたびに、貸出番号を進める
    public void Recycle() => InstanceId += 1;
}
