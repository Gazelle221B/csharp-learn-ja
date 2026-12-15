int[] tags = [12, 7, 17, 9, 14];
var shelves = new List<int>[5];
for (int i = 0; i < shelves.Length; i++)
    shelves[i] = new List<int>();
foreach (int tag in tags)
    shelves[tag % shelves.Length].Add(tag);

int target = 17;
bool found = false;
foreach (int tag in shelves[target % shelves.Length])
{
    Console.WriteLine($"照合 {tag}");
    if (tag != target) continue;
    found = true;
    break;
}
Console.WriteLine(found ? "引き渡し" : "該当なし");
