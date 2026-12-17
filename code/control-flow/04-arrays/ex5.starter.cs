// 月曜から日曜までの気温(添字 0 が月曜)
int[] temps = { 12, 15, 11, 14, 17, 19, 16 };

// TODO: 範囲 .. を使って、temps の一部を取り出す
//   midweek は水・木・金の 3 日、weekend は最後の 2 日
int[] midweek = [];
int[] weekend = [];

Console.WriteLine($"水〜金: {string.Join(" ", midweek)}");
Console.WriteLine($"土日: {string.Join(" ", weekend)}");
