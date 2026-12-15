// 1 読む / 2 足す / 4 書く / 7 画面に出す / 0 止まる
// TODO: 13・14・15 番地の 3 つの数を足して、画面に出す命令を書く
int[] program = [0, 0];

RunWith(program, [5, 6, 7]);
RunWith(program, [10, 20, 30]);

void RunWith(int[] code, int[] data)
{
    int[] memory = new int[16];
    for (int i = 0; i < code.Length; i++) memory[i] = code[i];
    for (int i = 0; i < data.Length; i++) memory[13 + i] = data[i];

    int pc = 0;
    int a = 0;
    while (memory[pc] != 0)
    {
        int op = memory[pc];
        int address = memory[pc + 1];
        pc += 2;
        if (op == 1) a = memory[address];
        if (op == 2) a += memory[address];
        if (op == 4) memory[address] = a;
        if (op == 7) Console.WriteLine($"画面: {a}");
    }
    Console.WriteLine("止まりました");
}
