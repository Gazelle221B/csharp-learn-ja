// continue: 今回の周回の残りをとばして、次の周回へ。
// break: ループ全体を終わらせる。
for (int i = 1; i <= 10; i++)
{
    if (i % 2 == 0)
    {
        continue; // 偶数はとばす
    }

    if (i > 7)
    {
        break; // 7 を超えたら打ち切る
    }

    Console.WriteLine($"{i} を処理します");
}

// 条件を満たす最初の値を探す。見つけたら break で抜ける。
int found = -1;
for (int i = 2; i <= 100; i++)
{
    if (i % 7 == 0 && i % 5 == 0)
    {
        found = i;
        break;
    }
}
Console.WriteLine($"7 でも 5 でも割り切れる最初の数: {found}");
