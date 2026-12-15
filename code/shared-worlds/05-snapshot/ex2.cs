int version = 7;
int page = 2;
var edits = new[] { (7, 8, 3), (9, 10, 5), (8, 9, 4) };
foreach (var (basis, next, number) in edits)
{
    if (basis != version)
    {
        Console.WriteLine($"版{version}のまま 全体を要求");
        break;
    }
    version = next;
    page = number;
    Console.WriteLine($"版{version} 解説{page}");
}
