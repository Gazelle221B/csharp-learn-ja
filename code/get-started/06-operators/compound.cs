// 複合代入: x += 3 は x = x + 3 と同じ
int x = 10;
x += 3;
Console.WriteLine(x);
x -= 5;
Console.WriteLine(x);
x *= 2;
Console.WriteLine(x);
x /= 4;
Console.WriteLine(x);
x %= 3;
Console.WriteLine(x);

// ++ と --: 1 増やす・1 減らす
int n = 5;
n++;
Console.WriteLine(n);
n--;
Console.WriteLine(n);

// 前置と後置の違い: 式の値が「増やす前」か「増やした後」か
int a = 5;
int b = a++;     // b には増やす前の 5 が入る
Console.WriteLine($"a={a}, b={b}");
int c = 5;
int d = ++c;     // d には増やした後の 6 が入る
Console.WriteLine($"c={c}, d={d}");
