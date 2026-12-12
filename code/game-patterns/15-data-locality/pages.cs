// コンピューターの読み方を、まねした模型 Memory です。
// 値の置き場は 0, 1, 2… と番号が付いた枠で、8 枠で 1 枚のプリントです。
// 1 枠を読むときは、その枠のプリントを 1 枚まるごと机に取ってきます。机には 4 枚まで置けます。
Memory inOrder = new Memory();
for (int place = 0; place < 32; place++) inOrder.Read(place); // 0, 1, 2, … 31
Console.WriteLine($"並んだ 32 枠を順に読む: 取りに行った {inOrder.Trips} 回");

Memory spread = new Memory();
for (int i = 0; i < 32; i++) spread.Read(i * 8); // 0, 8, 16, … 248
Console.WriteLine($"8 枠おきに 32 枠を読む: 取りに行った {spread.Trips} 回");

// 置き場の模型。机のプリントは、使った順に並べ、あふれたら一番前に使った 1 枚を戻します。
class Memory
{
    public const int PageSize = 8;
    const int DeskSize = 4;
    readonly List<int> desk = new List<int>(); // 机にあるプリントの番号

    public int Trips { get; private set; } // プリントを取りに行った回数

    public void Read(int place)
    {
        int page = place / PageSize;
        if (desk.Remove(page))
        {
            desk.Add(page); // 机にあった。使ったので一番後ろへ
            return;
        }
        Trips++;
        if (desk.Count == DeskSize) desk.RemoveAt(0);
        desk.Add(page);
    }
}
