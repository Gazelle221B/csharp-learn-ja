var gate = new System.Threading.Lock();
int count = 0;
void Count()
{
    for (int i = 0; i < 10000; i++)
    {
        lock (gate)
        {
            count++;
        }
    }
}

var first = new Thread(Count);
var second = new Thread(Count);
first.Start();
second.Start();
first.Join();
second.Join();
Console.WriteLine($"合計 {count}");
