// 保存先に置かれたファイル。中身はただの数の並び
int[] good = [1, 10, 2, 11, 4, 12, 7, 0, 0, 0, 3, 4, 0];
int[] bad = [1, 20, 0, 0];   // 使えない 20 番地を読もうとする

Start(good);
Start(bad);

void Start(int[] file)
{
    // 動かす前に、保存先の中身を主記憶へ写す
    int[] memory = new int[16];
    for (int i = 0; i < file.Length; i++) memory[i] = file[i];
    Console.WriteLine($"{file.Length} 個の数を主記憶へ写しました");

    int pc = 0;
    int a = 0;
    while (memory[pc] != 0)
    {
        int op = memory[pc];
        int address = memory[pc + 1];
        pc += 2;
        if (address >= memory.Length)
        {
            Console.WriteLine($"OS: {address} 番地は使えません。止めます");
            return;
        }
        if (op == 1) a = memory[address];
        if (op == 2) a += memory[address];
        if (op == 4) memory[address] = a;
        if (op == 7) AskOsToPrint(a);
    }
    Console.WriteLine(
        $"主記憶の 12 番地は {memory[12]}、保存先は {file[12]} のまま");
}

// 画面は、プログラムが直接ではなく OS が書き換える
void AskOsToPrint(int value) => Console.WriteLine($"画面: {value}");
