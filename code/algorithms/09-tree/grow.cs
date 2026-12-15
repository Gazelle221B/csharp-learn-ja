Node? root = null;
foreach (int key in new[] { 40, 20, 70, 50, 60, 20 })
    root = Add(root, key);
Show(root);

Node Add(Node? p, int key)
{
    if (p == null) return new Node(key);
    if (key < p.Key) p.Left = Add(p.Left, key);
    if (key > p.Key) p.Right = Add(p.Right, key);
    return p;
}

void Show(Node? p)
{
    if (p == null) return;
    Show(p.Left);
    Console.WriteLine(p.Key);
    Show(p.Right);
}

class Node(int key)
{
    public int Key = key;
    public Node? Left, Right;
}
