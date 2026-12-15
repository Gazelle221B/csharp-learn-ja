using System.Text;

byte[] data = { 4, 1, 1, 2, 66, 4, 8, 2, 1, 65,
                4, 2, 3, 1, 67, 6, 1, 4, 1, 233 };
int i = 0;
while (i < data.Length)
{
    int n = data[i];
    // TODO: 足りなければ止め、解説のときだけ本文を読む
    bool display = false;
    if (display)
    {
        string text = Encoding.UTF8.GetString(data, i + 4, n - 3);
        Console.WriteLine($"解説 {text}");
    }
    // TODO: そろった通知の次へ進む
    break;
}
Console.WriteLine($"保留 {data.Length - i} バイト");
