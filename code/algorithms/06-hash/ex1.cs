int[][] shelves = [[10], [], [2, 12, 7], [8], []];
foreach (int target in new[] { 12, 17, 4 })
{
    int checks = 0;
    bool found = false;
    foreach (int tag in shelves[target % shelves.Length])
    {
        checks++;
        if (tag != target) continue;
        found = true;
        break;
    }
    Console.WriteLine($"{target} {checks}回 {found}");
}
