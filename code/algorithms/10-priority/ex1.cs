foreach (int[] a in new int[][] { [3, 7, 4, 9], [3, 7, 4, 5], [8], [] })
{
    bool valid = true;
    for (int i = 1; i < a.Length; i++)
    {
        if (a[(i - 1) / 2] > a[i])
        {
            valid = false;
            break;
        }
    }
    Console.WriteLine(valid);
}
