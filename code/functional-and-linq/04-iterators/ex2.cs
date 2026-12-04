string[] words = ["apple", "", "kiwi", "banana", "", "cherry"];

foreach (var w in NonEmpty(words))
{
    Console.WriteLine(w);
}

static IEnumerable<string> NonEmpty(string[] source)
{
    foreach (var w in source)
    {
        if (w != "") yield return w;
    }
}
