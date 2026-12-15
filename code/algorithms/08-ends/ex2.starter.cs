int[] people = [5, 2, 2, 6, 4, 7];
int width = 3;
var q = new LinkedList<int>();
for (int i = 0; i < people.Length; i++)
{
    int left = i - width + 1;
    // TODO: 区間外の先頭と、今の人数以上の末尾を外す。
    q.AddLast(i);
    if (left >= 0)
        Console.WriteLine($"{q.First!.Value}番 {people[q.First.Value]}人");
}
