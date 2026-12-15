using System.Text;

foreach (string text in new[] { "水の音", "A", "" })
{
    string full = $"8|青|3|{text}";
    string edit = "7|8|3";
    int a = Encoding.UTF8.GetByteCount(full);
    int b = Encoding.UTF8.GetByteCount(edit);
    Console.WriteLine($"全体{a} 差分{b} 節約{a - b} バイト");
}
