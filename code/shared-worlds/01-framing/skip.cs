using System.Text;

byte[] data = {
    6, 1, 4, 2, 233, 157, 146,
    5, 9, 5, 1, 1, 2,
    4, 2, 6, 1, 65
};

int i = 0;
while (i < data.Length)
{
    int n = data[i];
    if (n < 3 || i + 1 + n > data.Length) break;

    int kind = data[i + 1];
    if (kind == 1 || kind == 2)
    {
        string label = kind == 1 ? "照明" : "解説";
        string text = Encoding.UTF8.GetString(data, i + 4, n - 3);
        Console.WriteLine($"版{data[i + 2]} 席{data[i + 3]} {label}={text}");
    }
    i += 1 + n;
}
Console.WriteLine($"次の位置 {i}");
