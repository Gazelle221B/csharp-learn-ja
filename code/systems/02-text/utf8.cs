using System.Text;

string[] samples = ["A", "é", "あ", "🍣"];
foreach (string s in samples)
{
    byte[] bytes = Encoding.UTF8.GetBytes(s);
    string hex = string.Join(" ", bytes.Select(b => b.ToString("X2")));
    string first = Convert.ToString(bytes[0], 2).PadLeft(8, '0');
    Console.WriteLine($"{s}  {bytes.Length} バイト  {hex}");
    Console.WriteLine($"    先頭の並び {first}");
}
