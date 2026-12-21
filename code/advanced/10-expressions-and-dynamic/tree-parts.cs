using System.Linq.Expressions;

Expression<Func<int, bool>> tree = price => price > 100;

// 中身は 2 つの値を比べる式なので、BinaryExpression として読む
var body = (BinaryExpression)tree.Body;

Console.WriteLine($"つなぎ方: {body.NodeType}");
Console.WriteLine($"左: {body.Left}");
Console.WriteLine($"  種類: {body.Left.NodeType}");
Console.WriteLine($"右: {body.Right}");
Console.WriteLine($"  種類: {body.Right.NodeType}");
