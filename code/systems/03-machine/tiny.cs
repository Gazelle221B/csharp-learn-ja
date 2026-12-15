// 命令は「番号, 番地」の 2 つの数で 1 組。足す数も同じ主記憶に並ぶ
string[] names =
    ["止まる", "読む", "足す", "引く", "書く", "0なら跳ぶ", "跳ぶ", "出す"];
int[] memory =
[
    1, 10,     //  0 番地: 10 番地を読む
    2, 11,     //  2 番地: 11 番地を足す
    4, 12,     //  4 番地: 12 番地に書く
    7, 0,      //  6 番地: 画面に出す(番地の欄は使わない)
    0, 0,      //  8 番地: 止まる(番地の欄は使わない)
    3, 4, 0,   // 10〜12 番地: データ
];

int pc = 0;    // 次に読む命令の番地
int a = 0;     // 計算中の値を入れる、CPU の中の箱
int op;
do
{
    op = memory[pc];
    int address = memory[pc + 1];
    string target = op == 0 || op == 7 ? "" : $" {address}";
    string line = $"{pc} 番地: {names[op]}{target}";
    pc += 2;       // 先に次の命令へ進めておく
    if (op == 1) a = memory[address];
    if (op == 2) a += memory[address];
    if (op == 4) memory[address] = a;
    Console.WriteLine($"{line} → A = {a}");
    if (op == 7) Console.WriteLine($"画面: {a}");
} while (op != 0);
Console.WriteLine($"12 番地の中身は {memory[12]}");
