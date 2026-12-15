var root = new Node(40, new Node(20),
    new Node(70, new Node(50, null, new Node(60))));
var after = Remove(root, 40);
Console.WriteLine($"根 {after?.Key}");
Console.WriteLine($"左 {after?.Left?.Key}");
Console.WriteLine($"右 {after?.Right?.Key}");
Console.WriteLine($"右の左 {after?.Right?.Left?.Key}");

Node? Remove(Node? p, int key)
{
    if (p == null) return null;
    if (key < p.Key) return p with { Left = Remove(p.Left, key) };
    if (key > p.Key) return p with { Right = Remove(p.Right, key) };

    if (p.Left == null) return p.Right;
    if (p.Right == null) return p.Left;
    var next = p.Right;
    while (next.Left != null) next = next.Left;
    return new Node(next.Key, p.Left, Remove(p.Right, next.Key));
}

record Node(int Key, Node? Left = null, Node? Right = null);
