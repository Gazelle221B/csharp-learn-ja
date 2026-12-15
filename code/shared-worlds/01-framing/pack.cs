using System.Text;

foreach (string text in new[] { "A", "青", "青A" })
{
    byte[] body = Encoding.UTF8.GetBytes(text);
    int size = 3 + body.Length;
    if (size > 255) continue;

    var bytes = new List<byte> { (byte)size, 1, 4, 2 };
    bytes.AddRange(body);
    Console.WriteLine($"{text} ({text.Length}) → {string.Join(" ", bytes)}");
}
