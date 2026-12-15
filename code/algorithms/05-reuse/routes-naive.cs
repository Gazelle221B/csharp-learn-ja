// 家(左上)から学校(右下)まで、右か下にだけ進む道順は何通りあるか。
// 交差点 (r, c) までの道順 = 上の交差点までの道順 + 左の交差点までの道順
const int Rows = 6;
const int Cols = 6;
int calls = 0;
int askedMiddle = 0;

long total = Routes(Rows - 1, Cols - 1);
Console.WriteLine($"道順 {total} 通り");
Console.WriteLine($"Routes を呼んだ {calls} 回");
Console.WriteLine($"そのうち (2, 2) を聞いた {askedMiddle} 回");

long Routes(int r, int c)
{
    calls++;
    if (r == 2 && c == 2)
    {
        askedMiddle++;
    }
    if (r == 0 || c == 0)
    {
        return 1; // 一番上の道か一番左の道は、まっすぐ進む 1 通りだけ
    }
    return Routes(r - 1, c) + Routes(r, c - 1);
}
