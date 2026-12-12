// 雨粒が 8 つの値を持つとします。毎フレーム使うのは、Y と Speed の 2 つだけです。
// 8 つ全部を 1 つの struct にした配列と、Y と Speed を別々の配列にした形を比べます。
const int Count = 20;

// 8 つの値の struct の配列: 1 個 8 枠。Y は 8 枠ごとに 1 つしかありません。
Memory wide = new Memory();
int wideStart = wide.New(Count * 8);
WideDrop[] wideDrops = new WideDrop[Count];
for (int i = 0; i < Count; i++) wideDrops[i].Speed = 1 + i % 3;

// 値ごとの配列: Y だけの配列と、Speed だけの配列。
Memory narrow = new Memory();
int yStart = narrow.New(Count);
int speedStart = narrow.New(Count);
int[] ys = new int[Count];
int[] speeds = new int[Count];
for (int i = 0; i < Count; i++) speeds[i] = 1 + i % 3;

for (int frame = 1; frame <= 3; frame++)
{
    for (int i = 0; i < Count; i++)
    {
        wide.Read(wideStart + i * 8); // Y
        wide.Read(wideStart + i * 8 + 1); // Speed
        wideDrops[i].Y += wideDrops[i].Speed;

        narrow.Read(yStart + i);
        narrow.Read(speedStart + i);
        ys[i] += speeds[i];
    }
}

Console.WriteLine($"8 つの値の struct の Y: {string.Join(" ", wideDrops.Take(6).Select(drop => drop.Y))} …");
Console.WriteLine($"値ごとの配列の Y:      {string.Join(" ", ys.Take(6))} …");
Console.WriteLine($"3 フレームで取りに行った回数: 8 つの値の struct {wide.Trips}、値ごとの配列 {narrow.Trips}");

struct WideDrop
{
    public int Y;
    public int Speed;
    // ここから下は、毎フレームは使わない値(割れたときの色や音など)
    public int Color;
    public int Sound;
    public int Size;
    public int Wind;
    public int Born;
    public int Score;
}

class Memory
{
    const int PageSize = 8;
    const int DeskSize = 4;
    readonly List<int> desk = new List<int>();
    int next;

    public int Trips { get; private set; }

    public int New(int size)
    {
        int place = next;
        next += size;
        return place;
    }

    public void Read(int place)
    {
        int page = place / PageSize;
        if (desk.Remove(page))
        {
            desk.Add(page);
            return;
        }
        Trips++;
        if (desk.Count == DeskSize) desk.RemoveAt(0);
        desk.Add(page);
    }
}
