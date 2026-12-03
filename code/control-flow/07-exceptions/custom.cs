// 独自の例外クラス。Exception を継承して作る(継承は oop パスで詳しく学ぶ)。
try
{
    Withdraw(balance: 500, amount: 800);
}
catch (InsufficientBalanceException ex)
{
    Console.WriteLine($"残高不足: {ex.Message}");
    Console.WriteLine($"不足額: {ex.Shortage} 円");
}

int Withdraw(int balance, int amount)
{
    if (amount > balance)
    {
        throw new InsufficientBalanceException(amount - balance);
    }
    return balance - amount;
}

class InsufficientBalanceException : Exception
{
    public int Shortage { get; }

    public InsufficientBalanceException(int shortage)
        : base($"{shortage} 円足りません")
    {
        Shortage = shortage;
    }
}
