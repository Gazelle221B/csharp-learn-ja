var root = new Node(8, new Node(3, null, new Node(5)), new Node(12));
foreach (int key in new[] { 8, 5, 6 })
{
    int depth = 0;
    Node? p = root;
    // TODO: 空か一致まで進む。辺を通るたびに深さを増やす。
    Console.WriteLine($"{key} {(p == null ? -1 : depth)}");
}

record Node(int Key, Node? Left = null, Node? Right = null);
