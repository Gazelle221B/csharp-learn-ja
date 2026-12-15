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
        // TODO: length が上限を超えたら、知らせを表示して return する
        // TODO: そろっていれば「受け取った: ○」と表示して取り除き、
        //       そろっていなければ break で次に届くのを待つ
        break;
    }
}
