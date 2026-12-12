// 雨粒 20 個を、毎フレーム Speed だけ落とします。class の配列と struct の配列で、
// 答えは同じになることと、模型 Memory で取りに行った回数を比べます。
const int Count = 20;

// class: 配列(矢印 20 個)を作り、雨粒を 1 つ作るたびに、しぶきの物(6 枠)も作るゲームだとします。
Memory classMemory = new Memory();
int arrows = classMemory.New(Count, 'A'); // A: 矢印
ClassDrop[] classDrops = new ClassDrop[Count];
for (int i = 0; i < Count; i++)
{
    classDrops[i] = new ClassDrop { Speed = 1 + i % 3, Place = classMemory.New(2, 'd') }; // d: 雨粒
    classMemory.New(6, 's'); // s: しぶき
}

// struct: 雨粒の値 20 個分(1 個 2 枠)を、配列 1 つにまとめて作ります。
Memory structMemory = new Memory();
int start = structMemory.New(Count * 2, 'd');
StructDrop[] structDrops = new StructDrop[Count];
for (int i = 0; i < Count; i++) structDrops[i].Speed = 1 + i % 3;

for (int frame = 1; frame <= 3; frame++)
{
    for (int i = 0; i < Count; i++)
    {
        classMemory.Read(arrows + i); // 配列の矢印を読む
        classMemory.Read(classDrops[i].Place); // 矢印の先の Y
        classMemory.Read(classDrops[i].Place + 1); // 矢印の先の Speed
        classDrops[i].Y += classDrops[i].Speed;

        structMemory.Read(start + i * 2); // 配列の中の Y
        structMemory.Read(start + i * 2 + 1); // 配列の中の Speed
        structDrops[i].Y += structDrops[i].Speed;
    }
}

Console.WriteLine($"class の Y:  {string.Join(" ", classDrops.Take(6).Select(drop => drop.Y))} …");
Console.WriteLine($"struct の Y: {string.Join(" ", structDrops.Take(6).Select(drop => drop.Y))} …");
Console.WriteLine($"class の置き場:  {classMemory.Layout(40)}");
Console.WriteLine($"struct の置き場: {structMemory.Layout(40)}");
Console.WriteLine($"3 フレームで取りに行った回数: class {classMemory.Trips}、struct {structMemory.Trips}");

class ClassDrop
{
    public int Y;
    public int Speed;
    public int Place; // 模型の中の置き場(Y が Place、Speed が Place + 1)
}

struct StructDrop
{
    public int Y;
    public int Speed;
}

class Memory
{
    const int PageSize = 8;
    const int DeskSize = 4;
    readonly List<int> desk = new List<int>();
    readonly List<char> marks = new List<char>(); // 置き場ごとの印(並びを描くため)
    int next;

    public int Trips { get; private set; }

    // 空いている置き場の先頭から size 枠を取り、その先頭の番号を返します。mark は並びを描く印です。
    public int New(int size, char mark)
    {
        int place = next;
        next += size;
        for (int i = 0; i < size; i++) marks.Add(mark);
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

    // はじめの count 枠を、プリント(8 枠)ごとに | で区切って描きます。
    public string Layout(int count)
    {
        string line = "";
        for (int i = 0; i < count; i++)
        {
            if (i > 0 && i % PageSize == 0) line += "|";
            line += marks[i];
        }
        return line;
    }
}
