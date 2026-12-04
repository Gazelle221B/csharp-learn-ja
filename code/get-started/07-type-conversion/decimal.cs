// double は 2 進数なので、0.1 のような 10 進数の小数を正確に表せない
double x = 0.1 + 0.2;
Console.WriteLine(x == 0.3);
Console.WriteLine(x);
double difference = x - 0.3;
double tolerance = 0.000000001;
Console.WriteLine(-tolerance < difference && difference < tolerance);

// decimal は 10 進数で計算するので、金額に向く
decimal y = 0.1m + 0.2m;
Console.WriteLine(y == 0.3m);
Console.WriteLine(y);

// double と decimal は暗黙には混ぜられない。明示的に変換する
double dv = 1.5;
decimal dm = (decimal)dv;
Console.WriteLine(dm * 2m);
