// マスの効果を、数の並び(命令の列)で書きます。数の意味は次のとおりです。
// 0 = 積む(すぐ後ろの数をスタックに積む)  1 = コイン(今のコインを積む)
// 2 = 足す  3 = 引く  4 = かける(上の 2 つを取り出して計算し、答えを積む)
// 5 = コインにする(1 つ取り出してコインにする)  6 = 進む(1 つ取り出して、その数だけ進む)
Player player = new Player { Coins = 3 };

List<int> doubleCoins = new List<int> { 1, 0, 2, 4, 5 };
Console.WriteLine($"コイン2倍  はじめ コイン {player.Coins}");
new Machine().Run(doubleCoins, player);
Console.WriteLine($"  おわり コイン {player.Coins}");

List<int> forward = new List<int> { 0, 5, 0, 2, 3, 6 };
Console.WriteLine($"5-2 マス進む  はじめ 位置 {player.Position}");
new Machine().Run(forward, player);
Console.WriteLine($"  おわり 位置 {player.Position}");

class Player
{
    public int Position { get; set; }
    public int Coins { get; set; }
}

class Machine
{
    // スタック: 最後に積んだものから取り出す、数の山
    readonly List<int> stack = new List<int>();

    void Push(int value) => stack.Add(value);

    int Pop()
    {
        int top = stack[stack.Count - 1];
        stack.RemoveAt(stack.Count - 1);
        return top;
    }

    public void Run(List<int> code, Player player)
    {
        int at = 0;   // 次に読む数の場所
        while (at < code.Count)
        {
            int op = code[at];
            at++;
            string name = "";
            int a;
            int b;
            switch (op)
            {
                case 0:
                    name = $"積む {code[at]}";
                    Push(code[at]);
                    at++;
                    break;
                case 1:
                    name = "コイン";
                    Push(player.Coins);
                    break;
                case 2:
                    name = "足す";
                    b = Pop();
                    a = Pop();
                    Push(a + b);
                    break;
                case 3:
                    name = "引く";
                    b = Pop();
                    a = Pop();
                    Push(a - b);
                    break;
                case 4:
                    name = "かける";
                    b = Pop();
                    a = Pop();
                    Push(a * b);
                    break;
                case 5:
                    name = "コインにする";
                    player.Coins = Pop();
                    break;
                case 6:
                    name = "進む";
                    player.Position += Pop();
                    break;
            }
            Console.WriteLine($"  {name} → [{string.Join(", ", stack)}]");
        }
    }
}
