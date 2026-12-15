int version = 7;
int page = 2;
var edits = new[] { (7, 8, 3), (9, 10, 5), (8, 9, 4) };
foreach (var (basis, next, number) in edits)
{
    // TODO: 基準が違えば現在の版と要求を表示し、ループを抜ける
    version = next;
    page = number;
    Console.WriteLine($"版{version} 解説{page}");
}
