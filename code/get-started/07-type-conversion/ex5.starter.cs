// TODO: 誤差が出ないように、3 つの変数を decimal に変える
double tea = 1.1;
double cake = 2.2;
double paid = 3.3;
Console.WriteLine($"合計: {tea + cake}");
Console.WriteLine($"ちょうど: {tea + cake == paid}");
