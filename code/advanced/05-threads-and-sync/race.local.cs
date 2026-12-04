int count = 0;
void Count()
{
    for (int i = 0; i < 10000; i++)
    {
        count++;
    }
}

var first = new Thread(Count);
var second = new Thread(Count);
first.Start();
second.Start();
first.Join();
second.Join();
// count の値は決めず、両方が終わるところまでを検証します。
Console.WriteLine("2 つの処理が終了");
