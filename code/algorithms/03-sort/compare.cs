// 入力した数の並びを、3 つのやり方で並べ替えて手数を比べます。
// 標準入力に、空白で区切った整数を 1 行で入れます。
int[] input = ReadNumbers(Console.ReadLine());
Console.WriteLine($"入力: {string.Join(" ", input)}");

// 同じ入力から始めるため、それぞれ写しを並べ替える
(int c1, int m1) = Selection((int[])input.Clone());
(int c2, int m2) = Insertion((int[])input.Clone());
(int c3, int m3) = Bubble((int[])input.Clone());
Console.WriteLine($"選ぶ: 比べた {c1} 回、動かした {m1} 回");
Console.WriteLine($"入れる: 比べた {c2} 回、動かした {m2} 回");
Console.WriteLine($"隣と入れ替え: 比べた {c3} 回、動かした {m3} 回");

int[] ReadNumbers(string? line)
{
    List<int> numbers = [];
    foreach (string part in (line ?? "").Split(' '))
    {
        if (int.TryParse(part, out int value))
        {
            numbers.Add(value);
        }
    }
    return numbers.ToArray();
}

(int compares, int moves) Selection(int[] a)
{
    int compares = 0, moves = 0;
    for (int i = 0; i < a.Length - 1; i++)
    {
        int min = i;
        for (int j = i + 1; j < a.Length; j++)
        {
            compares++;
            if (a[j] < a[min]) min = j;
        }
        if (min != i)
        {
            (a[i], a[min]) = (a[min], a[i]);
            moves++;
        }
    }
    return (compares, moves);
}

(int compares, int moves) Insertion(int[] a)
{
    int compares = 0, moves = 0;
    for (int i = 1; i < a.Length; i++)
    {
        int key = a[i];
        int j = i - 1;
        while (j >= 0)
        {
            compares++;
            if (a[j] <= key) break;
            a[j + 1] = a[j];
            moves++;
            j--;
        }
        a[j + 1] = key;
    }
    return (compares, moves);
}

(int compares, int moves) Bubble(int[] a)
{
    int compares = 0, moves = 0;
    for (int pass = 0; pass < a.Length - 1; pass++)
    {
        bool swapped = false;
        for (int j = 0; j < a.Length - 1 - pass; j++)
        {
            compares++;
            if (a[j] > a[j + 1])
            {
                (a[j], a[j + 1]) = (a[j + 1], a[j]);
                moves++;
                swapped = true;
            }
        }
        if (!swapped) break;
    }
    return (compares, moves);
}
