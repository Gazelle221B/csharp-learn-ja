// 今の残高では実行できないことを、用意された例外で知らせる。
try
{
    Withdraw(balance: 500, amount: 800);
}
catch (InvalidOperationException ex)
{
    Console.WriteLine($"残高不足: {ex.Message}");
}

int Withdraw(int balance, int amount)
{
    if (amount > balance)
    {
        int shortage = amount - balance;
        throw new InvalidOperationException($"{shortage} 円足りません");
    }
    return balance - amount;
}
