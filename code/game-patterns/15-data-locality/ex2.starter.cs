// Y と Speed を別々のリストに持つ雨粒です。地面(Y 6 以上)に着いた雨粒を取り除きます。
// 2 つのリストは、同じ番号が同じ雨粒です。TODO を書いてください。
List<int> ys = new List<int> { 0, 2, 4, 1 };
List<int> speeds = new List<int> { 1, 2, 3, 1 };

for (int frame = 1; frame <= 3; frame++)
{
    for (int i = 0; i < ys.Count; i++) ys[i] += speeds[i];
    // 後ろから見ると、取り除いても、まだ見ていない番号がずれません。
    for (int i = ys.Count - 1; i >= 0; i--)
    {
        if (ys[i] >= 6)
        {
            // TODO: ys と speeds の両方から、番号 i を取り除く
        }
    }
    Console.WriteLine($"{frame}: Y {string.Join(" ", ys)} / Speed {string.Join(" ", speeds)}");
}
