using System.Text;

foreach (string text in new[] { "", "白", "入口A", new string('x', 253) })
{
    int n = 3 + Encoding.UTF8.GetByteCount(text);
    Console.WriteLine(n <= 255 ? $"{n} → 全{n + 1}" : "長すぎる");
}
