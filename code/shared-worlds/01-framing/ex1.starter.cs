using System.Text;

foreach (string text in new[] { "", "白", "入口A", new string('x', 253) })
{
    // TODO: 本文をバイトで数え、三つの項目を足す
    int n = 0;
    Console.WriteLine(n <= 255 ? $"{n} → 全{n + 1}" : "長すぎる");
}
