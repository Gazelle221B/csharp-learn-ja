using System.Text;

byte[] all = Encoding.UTF8.GetBytes("ねこ\nいぬ\n");
int[] sizes = [4, 4, 6];   // 1 回ごとに届くバイト数
var pending = new List<byte>();   // まだ 1 行になっていない分
int from = 0;
foreach (int size in sizes)
{
    byte[] chunk = all[from..(from + size)];
    from += size;
    Console.WriteLine($"{size} バイト届く: 別々に読むと「{Show(chunk)}」");

    pending.AddRange(chunk);   // 届いた分を、残っていた分の後ろにつなぐ
    int end = pending.IndexOf((byte)'\n');
    while (end >= 0)
    {
        // 区切りの手前までがそろったので、ここで初めて文字に戻す
        byte[] line = [.. pending.Take(end)];
        Console.WriteLine($"  1 行そろった: {Encoding.UTF8.GetString(line)}");
        pending.RemoveRange(0, end + 1);
        end = pending.IndexOf((byte)'\n');
    }
}
Console.WriteLine($"手元に残った分: {pending.Count} バイト");

string Show(byte[] part) => Encoding.UTF8.GetString(part).Replace("\n", "⏎");
