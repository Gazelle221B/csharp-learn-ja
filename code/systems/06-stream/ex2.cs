using System.Text;

const int Limit = 10;   // 1 通の中身は 10 バイトまでと決めておく
Console.WriteLine($"1 通は {Limit} バイトまで");
byte[] all = [2, .. Encoding.UTF8.GetBytes("OK"),
    6, .. Encoding.UTF8.GetBytes("ねこ"), 200, 1, 2, 3];
int[] sizes = [2, 5, 4, 3];
var pending = new List<byte>();
int from = 0;
foreach (int size in sizes)
{
    pending.AddRange(all.Skip(from).Take(size));
    from += size;
    while (pending.Count > 0)
    {
        int length = pending[0];
        if (length > Limit)
        {
            Console.WriteLine($"長さ {length} は上限を超えています");
            return;
        }
        if (pending.Count < 1 + length) break;   // まだそろっていない

        byte[] body = [.. pending.Skip(1).Take(length)];
        Console.WriteLine($"受け取った: {Encoding.UTF8.GetString(body)}");
        pending.RemoveRange(0, 1 + length);
    }
}
