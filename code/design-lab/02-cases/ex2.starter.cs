foreach (int left in new[] { -1, 0, 1 })
{
    bool caught = false;
    // TODO: Take を呼び、想定した例外と引数名を確認する
    Console.WriteLine($"残り{left} 例外の確認={caught == (left < 0)}");
}

static int Take(int left)
{
    if (left < 0) throw new ArgumentOutOfRangeException(nameof(left));
    return left == 0 ? 0 : 1;
}
