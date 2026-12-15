int[] people = [6, 2, 5, 4, 7, 3];
int width = 3;
var line = new Queue<int>();
foreach (int n in people)
{
    line.Enqueue(n);
    if (line.Count > width) line.Dequeue();
    if (line.Count == width)
        Console.WriteLine($"{string.Join(",", line)} → {line.Max()}");
}
