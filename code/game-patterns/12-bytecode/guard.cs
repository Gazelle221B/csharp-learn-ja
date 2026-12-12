// 命令はゲームの外から来るので、まちがった命令でもゲームが止まらないように見張ります。
// 跳ぶ n は、数の並びの n 番目(0 から数える)へ戻る命令です。跳ぶ 0 は先頭へ戻ります。
Assembler assembler = new Assembler();
string[] names = { "ふつう", "ずっと積む", "ずっと跳ぶ", "空で足す" };
string[] programs =
{
    "積む 2\n進む",
    "積む 1\n跳ぶ 0",
    "跳ぶ 0",
    "足す",
};

for (int i = 0; i < programs.Length; i++)
{
    Player player = new Player();
    string result = new Machine().Run(assembler.Assemble(programs[i]), player);
    Console.WriteLine($"{names[i]} → {result}  位置 {player.Position}");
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
        ["跳ぶ"] = 7,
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
            // 積む と 跳ぶ だけは、すぐ後ろに数を 1 つ置く
            if (op == 0 || op == 7)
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
    const int StackLimit = 8;    // スタックに積める数の上限
    const int StepLimit = 100;   // 1 回に動かせる命令の数の上限

    readonly List<int> stack = new List<int>();

    public string Run(List<int> code, Player player)
    {
        int at = 0;
        int steps = 0;
        while (at < code.Count)
        {
            steps++;
            if (steps > StepLimit) return $"{StepLimit} 手で打ち切り";

            int op = code[at];
            at++;
            // 取り出す命令は、足りるだけ積んであるかを先に確かめる
            int need = op >= 2 && op <= 4 ? 2 : op == 5 || op == 6 ? 1 : 0;
            if (stack.Count < need) return "取り出す数が足りない";

            int a;
            int b;
            switch (op)
            {
                case 0:
                    if (stack.Count == StackLimit) return $"スタックがいっぱい({StackLimit} 個まで)";
                    stack.Add(code[at]);
                    at++;
                    break;
                case 1:
                    if (stack.Count == StackLimit) return $"スタックがいっぱい({StackLimit} 個まで)";
                    stack.Add(player.Coins);
                    break;
                case 2:
                case 3:
                case 4:
                    b = Pop();
                    a = Pop();
                    stack.Add(op == 2 ? a + b : op == 3 ? a - b : a * b);
                    break;
                case 5:
                    player.Coins = Pop();
                    break;
                case 6:
                    player.Position += Pop();
                    break;
                case 7:
                    at = code[at];
                    break;
            }
        }
        return "ふつうに終わった";
    }

    int Pop()
    {
        int top = stack[stack.Count - 1];
        stack.RemoveAt(stack.Count - 1);
        return top;
    }
}
