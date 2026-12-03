string[] words = ["apple", "", "kiwi", "banana", "", "cherry"];

foreach (var w in NonEmpty(words))
{
    Console.WriteLine(w);
}

// TODO: 空文字列を飛ばして、残りを順に yield return する
static IEnumerable<string> NonEmpty(string[] source)
{
    yield break;
}
