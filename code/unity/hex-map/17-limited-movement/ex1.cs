ShowStep(0, 5, 24);
ShowStep(20, 4, 24);
ShowStep(20, 5, 24);
ShowStep(24, 1, 24);
ShowStep(47, 1, 24);
ShowStep(47, 5, 24);
ShowStep(0, 10, 10);
ShowStep(3, 10, 10);
ShowStep(0, 11, 10);
ShowStep(15, 13, 12);

Walk("平地", 24, 5, 5, 5, 5, 5, 5);
Walk("平地", 12, 5, 5, 5, 5, 5, 5);
Walk("道", 12, 1, 1, 1, 1, 1, 1, 1, 1);
Walk("道", 3, 1, 1, 1, 1, 1, 1, 1);
Walk("道", 1, 1, 1, 1);
Walk("坂", 10, 10, 10, 10);
Walk("坂と道", 24, 10, 10, 10, 1, 13);

static void ShowStep(int distance, int moveCost, int speed)
{
    Print($"[枠{speed} 累計{distance} 費用{moveCost}]");
    int next = Movement.Advance(distance, moveCost, speed);
    if (next < 0)
    {
        Console.WriteLine("入れない");
        return;
    }
    int unused = next - distance - moveCost;
    Print($"累計{next} 使わない分{unused}");
    int before = Movement.GetTurn(distance, speed);
    int after = Movement.GetTurn(next, speed);
    Print($"ターン{before} から {after}");
}

static void Walk(string name, int speed, params int[] moveCosts)
{
    Print($"[{name} 枠{speed}]");
    int distance = 0;
    string distances = "累計 0";
    string turns = "ターン " + Movement.GetTurn(0, speed);
    foreach (int moveCost in moveCosts)
    {
        distance = Movement.Advance(distance, moveCost, speed);
        distances += " " + distance;
        turns += " " + Movement.GetTurn(distance, speed);
    }
    Console.WriteLine(distances);
    Console.WriteLine(turns);
}

// 小数点や負の符号が、環境で変わらないように表示する
static void Print(FormattableString text) =>
    Console.WriteLine(FormattableString.Invariant(text));

static class Movement
{
    // 累計が distance のセルへ着くターン。今の番が 0
    public static int GetTurn(int distance, int speed)
    {
        if (distance <= 0) return 0;
        return (distance - 1) / speed;
    }

    // 一歩進んだ後の累計。一枠で払えない一歩なら -1
    public static int Advance(int distance, int moveCost, int speed)
    {
        if (moveCost > speed) return -1;
        int next = distance + moveCost;
        int turn = GetTurn(next, speed);
        if (turn > GetTurn(distance, speed)) next = turn * speed + moveCost;
        return next;
    }
}
