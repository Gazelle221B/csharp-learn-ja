// 確かめる側(書き換えない)。必要になった分だけ作るかを、表示の順で確かめる
foreach (int ticket in Tickets(5))
{
    Console.WriteLine($"受け取った: {ticket}");
    if (ticket == 2) break;
}
Console.WriteLine("---");
IEnumerable<int> later = Tickets(3);
Console.WriteLine("まだ作らない");
foreach (int ticket in later)
{
    Console.WriteLine($"受け取った: {ticket}");
}

// 1 から count までの番号札を、渡す直前に「作る: 番号」と表示してから渡す
// TODO: 全部をリストに作ってから返すのをやめ、1 枚作るたびに yield return で渡す
static IEnumerable<int> Tickets(int count)
{
    List<int> made = [];
    for (int i = 1; i <= count; i++)
    {
        Console.WriteLine($"作る: {i}");
        made.Add(i);
    }
    return made;
}
