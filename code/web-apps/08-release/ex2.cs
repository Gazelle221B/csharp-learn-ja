var cases = new[] { (false, 0, 0),
    (true, 500, 0), (true, 200, 2), (true, 200, 3) };
foreach (var (test, code, count) in cases)
{
    string action = !test ? "配信を保留"
        : code == 200 && count == 3 ? "v2を続行" : "v1に戻す";
    Console.WriteLine(action);
}
