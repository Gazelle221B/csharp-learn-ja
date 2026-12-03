int[] array = [3, 1, 4];
List<int> list = [1, 5, 9, 2];
HashSet<int> set = [6, 6, 7];

// IEnumerable<int> を受け取れば、配列でもリストでも集合でも渡せる
Console.WriteLine(Sum(array));
Console.WriteLine(Sum(list));
Console.WriteLine(Sum(set));

int Sum(IEnumerable<int> numbers)
{
    int total = 0;
    foreach (int n in numbers)
    {
        total += n;
    }
    return total;
}
