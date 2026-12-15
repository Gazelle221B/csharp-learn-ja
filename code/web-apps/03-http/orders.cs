var orders = new List<int>();
foreach (string method in new[] { "GET", "POST", "GET" })
{
    if (method == "POST") orders.Add(2);
    int status = method == "POST" ? 201 : 200;
    Console.WriteLine($"{method} /orders → {status} {orders.Count}件");
}
