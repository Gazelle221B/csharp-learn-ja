// 背の低い順の 5 人から、150 cm 以上の人が始まる位置を探します。
int[] heights = { 138, 145, 150, 150, 160 };
int x = 150;
int lo = 0;
int hi = heights.Length;
while (lo < hi)
{
    int mid = (lo + hi) / 2;
    if (heights[mid] < x)
        lo = mid + 1; // mid 番までは x 未満
    else
        hi = mid;     // mid 番から右は x 以上
}
Console.WriteLine($"{lo} 番から");
