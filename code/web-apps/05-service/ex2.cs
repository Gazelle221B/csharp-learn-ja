var orders = new[] { (Owner: "青", No: 21), (Owner: "緑", No: 22),
    (Owner: "青", No: 23) };
foreach (string? user in new string?[] { "青", null, "黄" })
{
    if (user is null)
    {
        Console.WriteLine("ログインしてください");
        continue;
    }
    int count = orders.Count(x => x.Owner == user);
    Console.WriteLine($"{user} {count}件");
}
