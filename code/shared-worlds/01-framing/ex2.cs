using System.Text;

byte[] data = { 4, 1, 1, 2, 66, 4, 8, 2, 1, 65,
                4, 2, 3, 1, 67, 6, 1, 4, 1, 233 };
int i = 0;
while (i < data.Length)
{
    int n = data[i];
    if (n < 3 || i + 1 + n > data.Length) break;
    if (data[i + 1] == 2)
    {
        string text = Encoding.UTF8.GetString(data, i + 4, n - 3);
        Console.WriteLine($"解説 {text}");
    }
    i += 1 + n;
}
Console.WriteLine($"保留 {data.Length - i} バイト");
