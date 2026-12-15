var orders = new[] { (Owner: "青", No: 21), (Owner: "緑", No: 22) };
foreach (string? user in new string?[] { "青", "緑", null })
{
    if (user is null)
    {
        Console.WriteLine("ログインしてください");
        continue;
    }
    foreach (var order in orders.Where(x => x.Owner == user))
        Console.WriteLine($"{user}の控え {order.No}番");
}
