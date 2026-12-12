// 「3 マス戻る」マスの命令を、文字で書きます。TODO を書いてください。
// ヒント: 進む に負の数を渡すと戻ります。負の数は 0 から引いて作ります。
Player player = new Player { Position = 6 };
// TODO: 積む・引く・進む を使って、3 マス戻る命令を書く
string back = "";
Console.WriteLine($"はじめ 位置 {player.Position}");
new Machine().Run(new Assembler().Assemble(back), player);
Console.WriteLine($"おわり 位置 {player.Position}");

class Player
{
    public int Position { get; set; }
    public int Coins { get; set; }
}

// 文字の命令を、1 行ずつ数の並びに直す係
class Assembler
{
    // 命令の名前と、その番号の表
    readonly Dictionary<string, int> codes = new Dictionary<string, int>
    {
        ["積む"] = 0,
        ["コイン"] = 1,
        ["足す"] = 2,
        ["引く"] = 3,
        ["かける"] = 4,
        ["コインにする"] = 5,
        ["進む"] = 6,
    };

    public string Error { get; private set; } = "";

    public List<int> Assemble(string text)
    {
        List<int> code = new List<int>();
        string[] lines = text.Split('\n');
        for (int i = 0; i < lines.Length; i++)
        {
            string line = lines[i].Trim();
            if (line == "") continue;
            string[] words = line.Split(' ');
            if (!codes.TryGetValue(words[0], out int op))
            {
                Error = $"{i + 1} 行目: 知らない命令「{words[0]}」";
                return new List<int>();
            }
            code.Add(op);
            // 積む だけは、すぐ後ろに数を 1 つ置く
            if (op == 0)
            {
                if (words.Length < 2 || !int.TryParse(words[1], out int number))
                {
                    Error = $"{i + 1} 行目: {words[0]} の後ろに数がない";
                    return new List<int>();
                }
                code.Add(number);
            }
        }
        return code;
    }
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
