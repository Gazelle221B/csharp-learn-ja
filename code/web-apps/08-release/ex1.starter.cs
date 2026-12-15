foreach (int limit in new[] { 2, 3 })
{
    bool Accept(int n) => n >= 1 && n <= 3;
    // TODO: 下限の前後と設定した上限の前後を試す
    bool pass = true;
    Console.WriteLine($"上限{limit} {(pass ? "合格" : "要修正")}");
}
