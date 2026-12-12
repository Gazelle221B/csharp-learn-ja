// すごろくの盤。マスの効果は文字の命令で書いてあり、コードを作り直さずに差し替えられます。
// 盤は位置 0〜9 の 10 マスで、位置 9 がゴールです。さいころの目は決めておきます。
Dictionary<int, string> squares = new Dictionary<int, string>
{
    [2] = """
        コイン
        積む 3
        足す
        コインにする
        """,
    [4] = """
        積む 2
        進む
        """,
    [7] = """
        コイン
        積む 2
        かける
        コインにする
        """,
};
int[] dice = { 2, 2, 1, 3 };

Player player = new Player { Coins = 1 };
Assembler assembler = new Assembler();
Machine machine = new Machine();

foreach (int roll in dice)
{
    player.Position += roll;
    if (player.Position > 9) player.Position = 9;
    string note = "";
    if (squares.TryGetValue(player.Position, out string? text))
    {
        int landed = player.Position;
        machine.Run(assembler.Assemble(text), player);
        note = $"  (位置 {landed} のマスの命令を動かした)";
    }
    if (player.Position == 9) note += "  ゴール";
    Console.WriteLine($"さいころ {roll} → 位置 {player.Position}  コイン {player.Coins}{note}");
    if (player.Position == 9) break;
}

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
            int a;
            int b;
            switch (op)
            {
                case 0:
                    Push(code[at]);
                    at++;
                    break;
                case 1:
                    Push(player.Coins);
                    break;
                case 2:
                    b = Pop();
                    a = Pop();
                    Push(a + b);
                    break;
                case 3:
                    b = Pop();
                    a = Pop();
                    Push(a - b);
                    break;
                case 4:
                    b = Pop();
                    a = Pop();
                    Push(a * b);
                    break;
                case 5:
                    player.Coins = Pop();
                    break;
                case 6:
                    player.Position += Pop();
                    break;
            }
        }
    }
}
