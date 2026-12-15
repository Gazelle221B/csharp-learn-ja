var root = new Node(40, new Node(20),
    new Node(70, new Node(50, null, new Node(60))));
PrintRange(root, 40, 60);

void PrintRange(Node? p, int low, int high)
{
    if (p == null) return;
    // TODO: 必要な側だけ訪ね、範囲内の番号を小さい順に表示する。
}

record Node(int Key, Node? Left = null, Node? Right = null);
