// Agent(8)と Detailed(10)と Ignore Raycast(2)を外した札
int probeMask = ~((1 << 8) | (1 << 10) | (1 << 2));
// Stairs(9)だけを選んだ札
int stairsMask = 1 << 9;

ShowMask("Probe Mask", probeMask);
ShowMask("Stairs Mask", stairsMask);

static void ShowMask(string name, int mask)
{
    Console.WriteLine(name);
    Console.WriteLine($"Default {Mark(mask, 0)}");
    Console.WriteLine($"Agent {Mark(mask, 8)}");
    Console.WriteLine($"Stairs {Mark(mask, 9)}");
    Console.WriteLine($"Detailed {Mark(mask, 10)}");
    Console.WriteLine($"Layer 31 {Mark(mask, 31)}");
}

static string Mark(int mask, int layer)
{
    // TODO: layer に対応する 1 桁だけを 1 にした値を作る
    int layerBit = 0;
    // TODO: mask で、その桁が選ばれているかを調べる
    bool selected = false;
    return selected ? "○" : "×";
}
