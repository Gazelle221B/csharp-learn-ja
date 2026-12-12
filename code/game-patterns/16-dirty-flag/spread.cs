// 列車に印 dirty を持たせ、WorldX は読むときに、印があれば計算し直します。
// 親が動くと子の WorldX も古くなります。印を自分にだけ付ける形と、子にも広げる形を比べます。
foreach (bool spread in new[] { false, true })
{
    Console.WriteLine(spread ? "印を子にも広げる" : "印を自分にだけ付ける");
    Node.Spread = spread;
    Node.Computed = 0;
    Node engine = new Node("機関車", 2, null);
    Node car = new Node("客車", -3, engine);
    Node flag = new Node("旗", 1, car);
    Node[] all = { engine, car, flag };
    for (int frame = 1; frame <= 4; frame++)
    {
        if (frame == 1)
        {
            engine.Move(2);
            flag.Move(1);
            engine.Move(1);
        }
        if (frame == 3) engine.Move(2);
        if (frame == 4)
        {
            car.Move(-1);
            engine.Move(1);
        }
        Console.WriteLine($"  {frame}: {string.Join("・", all.Select(node => $"{node.Name} {node.WorldX}"))}");
    }
    Console.WriteLine($"  計算した回数: {Node.Computed} 回");
}

class Node
{
    public static bool Spread;
    public static int Computed;
    readonly List<Node> children = new List<Node>();
    int worldX;
    bool dirty = true; // はじめは、まだ計算していない

    public Node(string name, int localX, Node? parent)
    {
        Name = name;
        LocalX = localX;
        Parent = parent;
        parent?.children.Add(this);
    }

    public string Name { get; }
    public int LocalX { get; private set; }
    public Node? Parent { get; }

    public int WorldX
    {
        get
        {
            if (dirty)
            {
                worldX = (Parent?.WorldX ?? 0) + LocalX;
                Computed++;
                dirty = false;
            }
            return worldX;
        }
    }

    public void Move(int delta)
    {
        LocalX += delta;
        if (Spread) MarkDirty();
        else dirty = true; // 自分にだけ印を付ける
    }

    // 自分と、子と、子の子……に印を付けます。
    void MarkDirty()
    {
        dirty = true;
        foreach (Node child in children) child.MarkDirty();
    }
}
