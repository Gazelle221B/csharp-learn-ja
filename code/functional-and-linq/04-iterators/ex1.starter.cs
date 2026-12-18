// 確かめる側(書き換えない)。数え始めを変えて確かめる。0 からなら、1 つも返さない
Show(5);
Show(3);
Show(1);
Show(0);

void Show(int start)
{
    List<int> values = [];
    foreach (int n in Countdown(start))
    {
        values.Add(n);
    }
    string text = values.Count == 0 ? "なし" : string.Join(" ", values);
    Console.WriteLine($"{start} から: {text}");
}

// TODO: n から 1 まで、1 ずつ減らしながら yield return する
static IEnumerable<int> Countdown(int n)
{
    yield break;
}
