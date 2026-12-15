var heap = new List<int> { 2, 8, 4, 9, 10, 6 };
int min = heap[0];
heap[0] = heap[^1];
heap.RemoveAt(heap.Count - 1);
int i = 0;
while (2 * i + 1 < heap.Count)
{
    int child = 2 * i + 1;
    int right = child + 1;
    if (right < heap.Count && heap[right] < heap[child])
        child = right;
    if (heap[i] <= heap[child]) break;
    (heap[i], heap[child]) = (heap[child], heap[i]);
    i = child;
}
Console.WriteLine($"取り出し {min}");
Console.WriteLine(string.Join(" ", heap));
