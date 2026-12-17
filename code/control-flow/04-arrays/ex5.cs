// 月曜から日曜までの気温(添字 0 が月曜)
int[] temps = { 12, 15, 11, 14, 17, 19, 16 };

int[] midweek = temps[2..5];
int[] weekend = temps[^2..];

Console.WriteLine($"水〜金: {string.Join(" ", midweek)}");
Console.WriteLine($"土日: {string.Join(" ", weekend)}");
