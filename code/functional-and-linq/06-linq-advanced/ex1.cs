string[] words = ["apple", "avocado", "banana", "blueberry", "cherry", "apricot", "blackberry"];

var groups = words.GroupBy(w => w[0]).OrderBy(g => g.Key);
foreach (var g in groups)
{
    Console.WriteLine($"{g.Key}: {g.Count()}");
}
