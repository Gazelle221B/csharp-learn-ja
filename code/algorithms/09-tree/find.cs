var root = new Node(40, new Node(20), new Node(70, new Node(50)));
foreach (int key in new[] { 50, 60 })
{
    Node? p = root;
    while (p != null && p.Key != key)
    {
        Console.Write($"{p.Key} → ");
        p = key < p.Key ? p.Left : p.Right;
    }
    Console.WriteLine(p == null ? "空" : p.Key.ToString());
}

record Node(int Key, Node? Left = null, Node? Right = null);
