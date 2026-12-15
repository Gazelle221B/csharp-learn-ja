using System.Text;

byte[] data = Encoding.UTF8.GetBytes("HELLO\nOK\n");
using var stream = new MemoryStream(data);   // ファイルや通信の代わり
byte[] buffer = new byte[4];                 // 1 回に受け取れる大きさ
int total = 0;
while (true)
{
    // 戻り値は、実際に読めたバイト数。頼んだ数より少ないこともある
    int read = stream.Read(buffer, 0, buffer.Length);
    if (read == 0) break;   // 0 は「もう続きがない」の合図
    total += read;
    string text = Encoding.UTF8.GetString(buffer, 0, read);
    Console.WriteLine($"{read} バイト: {text.Replace("\n", "⏎")}");
}
Console.WriteLine($"合わせて {total} バイト");
