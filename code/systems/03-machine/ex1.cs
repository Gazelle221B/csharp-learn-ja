// 1 読む / 2 足す / 4 書く / 7 画面に出す / 0 止まる
// 13〜15 番地を順に足し、最後に画面へ出してから止まる
int[] program = [1, 13, 2, 14, 2, 15, 7, 0, 0, 0];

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
