// 同じ道順の問題を、答えを記録しながら解きます(メモ化)。
const int Rows = 6;
const int Cols = 6;
long[,] memo = new long[Rows, Cols];
for (int r = 0; r < Rows; r++)
{
    for (int c = 0; c < Cols; c++)
    {
        memo[r, c] = -1; // -1 は「まだ計算していない」の印
    }
}
int calls = 0;
int computed = 0;

long total = Routes(Rows - 1, Cols - 1);
Console.WriteLine($"道順 {total} 通り");
Console.WriteLine($"Routes を呼んだ {calls} 回、計算した {computed} 回");

long Routes(int r, int c)
{
    calls++;
    if (memo[r, c] >= 0)
    {
        return memo[r, c]; // 前に出した答えをそのまま使う
    }
    computed++;
    long answer = r == 0 || c == 0 ? 1 : Routes(r - 1, c) + Routes(r, c - 1);
    memo[r, c] = answer;
    return answer;
}
