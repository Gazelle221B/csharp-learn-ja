int count = 3;   // 14 番地に置く、数え始めの数
int[] memory =
[
    1, 14,   //  0: 14 番地を読む
    5, 12,   //  2: A が 0 なら 12 番地へ跳ぶ
    7, 0,    //  4: 画面に出す
    3, 15,   //  6: 15 番地を引く
    4, 14,   //  8: 14 番地に書く
    6, 2,    // 10: 2 番地へ跳ぶ
    0, 0,    // 12: 止まる
    count, 1,   // 14〜15: データ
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
        case 3: a -= memory[address]; break;
        case 4: memory[address] = a; break;
        case 5: if (a == 0) pc = address; break;
        case 6: pc = address; break;
        case 7: Console.WriteLine($"画面: {a}"); break;
    }
}
Console.WriteLine($"止まるまでに {steps} 命令");
