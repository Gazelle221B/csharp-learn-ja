// 気球と、気球につるしたかご、かごに乗った人です。高さ WorldY は「親の WorldY + 自分の LocalY」です。
// MarkDirty で、自分と子と子の子……に印を付けます。
Node balloon = new Node("気球", 10, null);
Node basket = new Node("かご", -3, balloon);
Node rider = new Node("人", 1, basket);
Node[] all = { balloon, basket, rider };

for (int frame = 1; frame <= 3; frame++)
{
    if (frame == 2) balloon.Move(4); // 気球が上がる
    if (frame == 3) basket.Move(-1); // かごのひもが伸びる
    Console.WriteLine($"{frame}: {string.Join("・", all.Select(node => $"{node.Name} {node.WorldY}"))}");
}

class Node
{
    readonly List<Node> children = new List<Node>();
    int worldY;
    bool dirty = true;

    public Node(string name, int localY, Node? parent)
    {
        Name = name;
        LocalY = localY;
        Parent = parent;
        parent?.children.Add(this);
    }

    public string Name { get; }
    public int LocalY { get; private set; }
    public Node? Parent { get; }

    public int WorldY
    {
        get
        {
            if (dirty)
            {
                worldY = (Parent?.WorldY ?? 0) + LocalY;
                dirty = false;
            }
            return worldY;
        }
    }

    public void Move(int delta)
    {
        LocalY += delta;
        MarkDirty();
    }

    void MarkDirty()
    {
        dirty = true;
        foreach (Node child in children) child.MarkDirty(); // 子が、その子に広げる
    }
}
