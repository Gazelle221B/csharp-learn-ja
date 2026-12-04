string[] designs = { "星", "月", "雲" };
Random first = new Random(42);
Random replay = new Random(42);

for (int turn = 1; turn <= 3; turn++)
{
    int firstIndex = first.Next(designs.Length);
    int replayIndex = replay.Next(designs.Length);
    bool sameDesign = designs[firstIndex] == designs[replayIndex];
    Console.WriteLine($"{turn} 回目: {(sameDesign ? "一致" : "不一致")}");
}
