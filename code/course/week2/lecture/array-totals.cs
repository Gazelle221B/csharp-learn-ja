int[] boxes = { 3, 0, 5 };
boxes[1] = 2;
int total = 0;
foreach (int count in boxes)
{
    total += count;
}
Console.WriteLine($"箱の数: {boxes.Length}");
Console.WriteLine($"品物の合計: {total}");
