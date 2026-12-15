foreach (int limit in new[] { 2, 3 })
{
    bool Accept(int n) => n >= 1 && n <= 3;
    bool pass = !Accept(0) && Accept(1)
        && Accept(limit) && !Accept(limit + 1);
    Console.WriteLine($"上限{limit} {(pass ? "合格" : "要修正")}");
}
