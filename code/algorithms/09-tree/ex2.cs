var root = new Node(40, new Node(20),
    new Node(70, new Node(50, null, new Node(60))));
PrintRange(root, 40, 60);

void PrintRange(Node? p, int low, int high)
{
    if (p == null) return;
    if (low < p.Key) PrintRange(p.Left, low, high);
    if (low <= p.Key && p.Key <= high) Console.WriteLine(p.Key);
    if (p.Key < high) PrintRange(p.Right, low, high);
}

record Node(int Key, Node? Left = null, Node? Right = null);
