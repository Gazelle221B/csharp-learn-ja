var orders = new List<int>();
foreach (bool delivered in new[] { false, true })
{
    orders.Add(2);
    string screen = delivered ? "受付を確認" : "結果不明";
    Console.WriteLine($"{screen} 店には{orders.Count}件");
}
