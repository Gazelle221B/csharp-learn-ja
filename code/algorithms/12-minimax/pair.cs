int[] a = [7, 5];
int[] b = [3, 11];

int left = Math.Min(a[0], a[1]);
int right = Math.Min(b[0], b[1]);
Console.WriteLine($"A {left}点 / B {right}点");
Console.WriteLine($"先手 {Math.Max(left, right)}点");
