using System.Linq.Expressions;

Expression<Func<Fruit, bool>> tree = f => f.Price > 99 && f.Stock < 5;
Walk(tree.Body, "");

// 枝分かれする所では、左と右をもう一度同じ方法で読む
static void Walk(Expression node, string indent)
{
    if (node is BinaryExpression branch)
    {
        Console.WriteLine(indent + branch.NodeType);
        Walk(branch.Left, indent + "  ");
        Walk(branch.Right, indent + "  ");
    }
    else
    {
        Console.WriteLine($"{indent}{node} ({node.NodeType})");
    }
}

record Fruit(string Name, int Price, int Stock);
