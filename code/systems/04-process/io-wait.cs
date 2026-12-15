// C は CPU を使う時間、. は入出力の返事を待つ時間
string[] plans = ["C...C", "CCCC"];
string[] marks = ["読", "計"];

string line = "";
int[] at = [0, 0];   // それぞれ、予定の何文字目まで進んだか
int last = 1;        // 最後に動いた仕事。次は、その隣から探す
while (at[0] < plans[0].Length || at[1] < plans[1].Length)
{
    int chosen = -1;
    for (int n = 1; n <= 2 && chosen < 0; n++)
    {
        int i = (last + n) % 2;
        if (at[i] < plans[i].Length && plans[i][at[i]] == 'C') chosen = i;
    }

    // 返事を待つ仕事は、CPU を使わなくても時間が進む
    for (int i = 0; i < 2; i++)
    {
        if (at[i] < plans[i].Length && plans[i][at[i]] == '.') at[i]++;
    }

    line += chosen < 0 ? "・" : marks[chosen];
    if (chosen < 0) continue;
    at[chosen]++;
    last = chosen;
}
Console.WriteLine($"待つ間に交代する: {line} ({line.Length})");

// 比べる相手。待つ間も CPU を手放さず、1 つずつ終わらせる
string alone = "";
for (int i = 0; i < 2; i++)
{
    foreach (char c in plans[i]) alone += c == 'C' ? marks[i] : "・";
}
Console.WriteLine($"待つ間も手放さない: {alone} ({alone.Length})");
