string[] words = ["banana", "fig", "cherry", "kiwi", "apple", "date"];

foreach (var w in words.OrderBy(w => w.Length).ThenBy(w => w, StringComparer.Ordinal))
{
    Console.WriteLine(w);
}
