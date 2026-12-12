using System.Collections.Generic;

namespace CSharpLearn.GamePatterns.Bytecode
{
    // 遊ぶ人の位置とコインです。
    public sealed class Player
    {
        public int Position { get; set; }
        public int Coins { get; set; }
    }

    // 文字の命令を数の並びに直し(Assemble)、数の並びをスタックで動かす(Run)機械です。
    // 第12回の C# の例 guard.cs と同じ命令と見張りを持ちます。
    public sealed class Machine
    {
        public const int StackLimit = 8;
        public const int StepLimit = 100;

        static readonly Dictionary<string, int> codes = new Dictionary<string, int>
        {
            ["積む"] = 0, ["コイン"] = 1, ["足す"] = 2, ["引く"] = 3, ["かける"] = 4,
            ["コインにする"] = 5, ["進む"] = 6, ["跳ぶ"] = 7,
        };

        readonly List<int> stack = new List<int>();

        public string Error { get; private set; } = "";

        public List<int> Assemble(string text)
        {
            Error = "";
            var code = new List<int>();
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

        public string Run(List<int> code, Player player)
        {
            stack.Clear();
            int at = 0;
            int steps = 0;
            while (at < code.Count)
            {
                steps++;
                if (steps > StepLimit) return $"{StepLimit} 手で打ち切り";
                int op = code[at];
                at++;
                int need = op >= 2 && op <= 4 ? 2 : op == 5 || op == 6 ? 1 : 0;
                if (stack.Count < need) return "取り出す数が足りない";
                if ((op == 0 || op == 1) && stack.Count == StackLimit) return $"スタックがいっぱい({StackLimit} 個まで)";
                switch (op)
                {
                    case 0:
                        stack.Add(code[at]);
                        at++;
                        break;
                    case 1:
                        stack.Add(player.Coins);
                        break;
                    case 2:
                    case 3:
                    case 4:
                        int b = Pop();
                        int a = Pop();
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
}
