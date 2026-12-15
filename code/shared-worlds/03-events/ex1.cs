string[] actions = { "赤", "音", "青", "音", "音" };
foreach (int join in new[] { 0, 3, 5 })
{
    string light = "白";
    int count = 0;
    for (int i = 0; i < actions.Length; i++)
    {
        if (actions[i] != "音") light = actions[i];
        else if (i >= join) count++;
    }
    Console.WriteLine($"{join}番の前に参加 → {light} 音{count}回");
}
