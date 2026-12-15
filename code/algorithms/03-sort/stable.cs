// 届いた順に並んだ荷物を、地区の番号順に並べ替えます。
// 同じ地区の中では、先に届いた荷物を先に配りたいとします。
Parcel[] arrived =
{
    new("A", 2), new("B", 1), new("C", 2), new("D", 1), new("E", 3),
};
Console.WriteLine($"届いた順: {Show(arrived)}");

Parcel[] picked = (Parcel[])arrived.Clone();
SelectionByArea(picked);
Console.WriteLine($"選ぶ並べ替え: {Show(picked)}");

Parcel[] inserted = (Parcel[])arrived.Clone();
InsertionByArea(inserted);
Console.WriteLine($"入れる並べ替え: {Show(inserted)}");

// LINQ の OrderBy も、同じ地区の中の順番を保つ
Console.WriteLine($"OrderBy: {Show(arrived.OrderBy(p => p.Area).ToArray())}");

string Show(Parcel[] list) =>
    string.Join(" ", list.Select(p => $"{p.Name}{p.Area}"));

void SelectionByArea(Parcel[] a)
{
    for (int i = 0; i < a.Length - 1; i++)
    {
        int min = i;
        for (int j = i + 1; j < a.Length; j++)
        {
            if (a[j].Area < a[min].Area) min = j;
        }
        // 離れた席と入れ替えるので、同じ地区の荷物を飛び越すことがある
        (a[i], a[min]) = (a[min], a[i]);
    }
}

void InsertionByArea(Parcel[] a)
{
    for (int i = 1; i < a.Length; i++)
    {
        Parcel key = a[i];
        int j = i - 1;
        // 地区が「大きい」ときだけずらす。同じ地区は追い越さない
        while (j >= 0 && a[j].Area > key.Area)
        {
            a[j + 1] = a[j];
            j--;
        }
        a[j + 1] = key;
    }
}

record Parcel(string Name, int Area);
