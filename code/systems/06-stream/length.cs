using System.Text;

// 送り手: 中身のバイト数を先に 1 バイトで書き、その後に中身を続ける
string[] messages = ["はい", "1\n2", "またね"];
var sent = new List<byte>();
foreach (string message in messages)
{
    byte[] body = Encoding.UTF8.GetBytes(message);
    sent.Add((byte)body.Length);
    sent.AddRange(body);
}

// 受け手: 長さの分だけそろうまで待つ
int[] sizes = [3, 5, 7, 6];
var pending = new List<byte>();
int from = 0;
foreach (int size in sizes)
{
    pending.AddRange(sent.Skip(from).Take(size));
    from += size;
    Console.WriteLine($"{size} バイト届く → 手元 {pending.Count} バイト");
    while (pending.Count > 0 && pending.Count >= 1 + pending[0])
    {
        int length = pending[0];
        byte[] body = [.. pending.Skip(1).Take(length)];
        string text = Encoding.UTF8.GetString(body).Replace("\n", "⏎");
        Console.WriteLine($"  1 通そろった: 「{text}」({length} バイト)");
        pending.RemoveRange(0, 1 + length);
    }
}
