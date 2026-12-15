int[] people = [5, 2, 2, 6, 4, 7];
int width = 3;
var q = new LinkedList<int>();
for (int i = 0; i < people.Length; i++)
{
    int left = i - width + 1;
    if (q.First != null && q.First.Value < left) q.RemoveFirst();
    while (q.Last != null && people[q.Last.Value] >= people[i])
        q.RemoveLast();
    q.AddLast(i);
    if (left >= 0)
        Console.WriteLine($"{q.First!.Value}番 {people[q.First.Value]}人");
}
