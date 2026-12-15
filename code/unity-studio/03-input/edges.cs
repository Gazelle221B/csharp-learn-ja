// 1 コマごとに「今、指が乗っているか」を並べた
bool[] touching = [false, true, true, true, false, false];
bool before = false;

for (int frame = 0; frame < touching.Length; frame++)
{
    bool now = touching[frame];
    string sign = now && !before ? "押した瞬間"
        : now ? "押し続け"
        : before ? "離した瞬間" : "-";
    Console.WriteLine($"{frame} コマ目: {sign}");
    before = now;
}
