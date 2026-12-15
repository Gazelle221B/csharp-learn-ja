// 背の順に並んだ列(cm)。同じ背の人もいます。
// 「x 以上の人が始まる位置」を探すと、いる・いない・空の列を同じ形で扱えます。
int[] heights = { 138, 142, 145, 150, 150, 150, 153, 160 };

Show("列", heights, 150);
Show("列", heights, 149);
Show("列", heights, 170);
Show("空の列", [], 150);

void Show(string name, int[] line, int x)
{
    int start = FirstAtLeast(line, x);
    int end = FirstAtLeast(line, x + 1);
    if (start < end)
    {
        Console.WriteLine($"{name}で {x} cm: {start} 番から {end - start} 人");
    }
    else
    {
        Console.WriteLine($"{name}で {x} cm: いない。入るなら {start} 番");
    }
}

// lo より左は全員 x 未満、hi から右は全員 x 以上、という約束を守る
int FirstAtLeast(int[] a, int x)
{
    int lo = 0;
    int hi = a.Length;
    while (lo < hi)
    {
        int mid = (lo + hi) / 2;
        if (a[mid] < x)
        {
            lo = mid + 1;
        }
        else
        {
            hi = mid;
        }
    }
    return lo; // lo と hi が重なった所が境目
}
