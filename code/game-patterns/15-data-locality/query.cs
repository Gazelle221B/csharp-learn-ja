// 速さの欄がない雨粒を、この模型では null で表す。
string[] ids = { "A", "B", "C" };
int[] heights = { 8, 8, 8 };
int?[] speeds = { 2, null, 0 };

for (int i = 0; i < ids.Length; i++)
{
    if (speeds[i] is int speed)
    {
        heights[i] -= speed;
        Console.WriteLine($"{ids[i]} 対象 高さ {heights[i]}");
    }
    else
    {
        Console.WriteLine($"{ids[i]} 対象外 高さ {heights[i]}");
    }
}
