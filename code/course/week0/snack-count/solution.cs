int bags = ReadCount();
int looseBiscuits = ReadCount();

int biscuitsPerBag = 8;
int total = bags * biscuitsPerBag + looseBiscuits;
Console.WriteLine($"ビスケット: {total}個");

static int ReadCount()
{
    return int.Parse(Console.ReadLine() ?? "0");
}
