var heap = new List<int> { 4, 8, 6, 9, 10 };
heap.Add(2);
int i = heap.Count - 1;
while (i > 0)
{
    int parent = (i - 1) / 2;
    if (heap[parent] <= heap[i]) break;
    (heap[parent], heap[i]) = (heap[i], heap[parent]);
    i = parent;
    Console.WriteLine(string.Join(" ", heap));
}
