int left = 2;
int want = 3;
int part = Math.Min(left, want);
int all = want <= left ? want : 0;

Console.WriteLine($"渡せる分だけ: {part}枚、残り{left - part}枚");
Console.WriteLine($"全員分そろえば: {all}枚、残り{left - all}枚");
