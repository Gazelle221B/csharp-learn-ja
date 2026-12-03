// ラムダ式は、外側の変数を「変数そのもの」として取り込む(キャプチャ)
int count = 0;
Action increment = () => count++;

increment();
increment();
Console.WriteLine($"count = {count}");

// 取り込んだ後で変数を書き換えると、ラムダ式の側にも見える
int rate = 10;
Func<int, int> withRate = price => price * rate / 100;
Console.WriteLine(withRate(500));
rate = 20;
Console.WriteLine(withRate(500));

// 呼び出しのたびに、独立したカウンターを作る
var a = MakeCounter();
var b = MakeCounter();
Console.WriteLine($"{a()} {a()} {a()}");
Console.WriteLine($"{b()}");

static Func<int> MakeCounter()
{
    int n = 0; // この変数は、返されたラムダ式が生きている間ずっと残る
    return () => ++n;
}
