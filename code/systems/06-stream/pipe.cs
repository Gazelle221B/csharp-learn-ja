using System.Text;

const int Capacity = 5;   // パイプの中に置いておけるバイト数
var pipe = new Queue<byte>();
byte[] source = Encoding.UTF8.GetBytes("ねこ\nいぬ\n");   // 14 バイト
int sent = 0;
int round = 1;
while (sent < source.Length || pipe.Count > 0)
{
    // 書き手: 空きがある分だけ入れる。いっぱいなら残りは待つ
    int wrote = 0;
    while (sent < source.Length && pipe.Count < Capacity)
    {
        pipe.Enqueue(source[sent]);
        sent++;
        wrote++;
    }

    // 読み手: 1 回に 4 バイトまで取り出す
    int took = 0;
    while (pipe.Count > 0 && took < 4)
    {
        pipe.Dequeue();
        took++;
    }
    Console.WriteLine(
        $"{round} 回目: 書いた {wrote} / 読んだ {took} / 残り {pipe.Count}");
    round++;
}
