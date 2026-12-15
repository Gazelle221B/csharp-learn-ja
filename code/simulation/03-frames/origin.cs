int target = 300;              // 会場で頭を置きたい位置（cm）
int[] offsets = [0, 40, -20];  // 機器の原点から右が正、左が負
foreach (int offset in offsets)
{
    int origin = target - offset;
    int head = origin + offset;
    Console.WriteLine($"ずれ {offset} → 原点 {origin}、頭 {head}");
}
