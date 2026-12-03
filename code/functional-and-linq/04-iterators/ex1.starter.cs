foreach (var n in Countdown(5))
{
    Console.WriteLine(n);
}

// TODO: n から 1 まで、1 ずつ減らしながら yield return する
static IEnumerable<int> Countdown(int n)
{
    yield break;
}
