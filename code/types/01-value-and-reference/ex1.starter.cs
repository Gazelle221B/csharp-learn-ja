var a = new Score { Value = 10 };
var b = a;
b.Value = 50;

// TODO: a.Value と b.Value を「a=?, b=?」の形で表示する
// ヒント: Score は struct です。

struct Score
{
    public int Value;
}
