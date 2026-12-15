// 受付で集めた整理券の控え。並び順はばらばらです。
// 入力した番号を、前から 1 枚ずつ見て探します。
int[] tickets = { 52, 17, 88, 31, 64, 9, 75, 40 };

if (!int.TryParse(Console.ReadLine(), out int target))
{
    Console.WriteLine("番号を整数で入れてください");
    return;
}

int looked = 0;
int found = -1;
for (int i = 0; i < tickets.Length; i++)
{
    looked++;
    if (tickets[i] == target)
    {
        found = i;
        break;
    }
}

// 並び順に決まりがないので、最後まで見ないと「ない」とは言えない
if (found >= 0)
{
    Console.WriteLine($"{target} 番は {found} 番の位置。{looked} 枚見た");
}
else
{
    Console.WriteLine($"{target} 番はない。{looked} 枚見た");
}
