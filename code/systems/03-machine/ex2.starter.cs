// 8 は「入力」。キーボードの列から 1 つ取り出し、A に入れる
var keyboard = new Queue<int>([4, 5, 6, 0]);
int[] memory =
[
    8, 0,    //  0: 入力を 1 つ受け取る
    5, 10,   //  2: A が 0 なら 10 番地へ跳ぶ
    2, 16,   //  4: 16 番地を足す
    4, 16,   //  6: 16 番地に書く
    6, 0,    //  8: 0 番地へ跳ぶ
    1, 16,   // 10: 16 番地を読む
    7, 0,    // 12: 画面に出す
    0, 0,    // 14: 止まる
    0,       // 16: これまでの合計
];

int pc = 0;
int a = 0;
int steps = 0;
bool running = true;
while (running)
{
    int op = memory[pc];
    int address = memory[pc + 1];
    pc += 2;
    steps++;
    switch (op)
    {
        case 0: running = false; break;
        case 1: a = memory[address]; break;
        case 2: a += memory[address]; break;
        case 4: memory[address] = a; break;
        case 5: if (a == 0) pc = address; break;
        case 6: pc = address; break;
        case 7: Console.WriteLine($"画面: {a}"); break;
        // TODO: 8 のとき、keyboard から 1 つ取り出して A に入れる
    }
}
Console.WriteLine($"止まるまでに {steps} 命令");
