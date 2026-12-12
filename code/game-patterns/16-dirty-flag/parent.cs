// 線路の上の列車です。客車は機関車に、旗は客車に付いていて、置き場 X は親からの距離(LocalX)で決めます。
// 線路の上の位置 WorldX は「親の WorldX + 自分の LocalX」です。
// 値を変えるたびに、その物と子を全部すぐ計算し直すと、何回計算するかを数えます。
Node engine = new Node("機関車", 2, null);
Node car = new Node("客車", -3, engine);
Node flag = new Node("旗", 1, car);
Node[] all = { engine, car, flag };
Node.Computed = 0; // 作ったときの計算は数えない

// 1 フレーム目に 3 回、3 フレーム目に 1 回、4 フレーム目に 2 回、値が変わります。
for (int frame = 1; frame <= 4; frame++)
{
    if (frame == 1)
    {
        engine.Move(2); // 機関車が進む
        flag.Move(1); // 旗がはためく
        engine.Move(1);
    }
    if (frame == 3) engine.Move(2);
    if (frame == 4)
    {
        car.Move(-1); // 連結が伸びる
        engine.Move(1);
    }
    // 描くときは、計算しておいた WorldX を読むだけ
    Console.WriteLine($"{frame}: {string.Join("・", all.Select(node => $"{node.Name} {node.WorldX}"))}");
}
Console.WriteLine($"計算した回数: {Node.Computed} 回");

class Node
{
    public static int Computed;
    readonly List<Node> children = new List<Node>();

    public Node(string name, int localX, Node? parent)
    {
        Name = name;
        LocalX = localX;
        Parent = parent;
        parent?.children.Add(this);
        Compute();
    }

    public string Name { get; }
    public int LocalX { get; private set; }
    public Node? Parent { get; }
    public int WorldX { get; private set; }

    public void Move(int delta)
    {
        LocalX += delta;
        Compute(); // すぐ計算し直す
    }

    // 自分の WorldX を計算し、子にも順に計算させます。
    void Compute()
    {
        WorldX = (Parent?.WorldX ?? 0) + LocalX;
        Computed++;
        foreach (Node child in children) child.Compute();
    }
}
