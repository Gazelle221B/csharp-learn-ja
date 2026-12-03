// balance は private。外からは Deposit / Withdraw / GetBalance 経由でだけ触れる
BankAccount account = new BankAccount();
account.Deposit(1000);
account.Withdraw(300);
account.Withdraw(5000);     // 足りないので失敗する
Console.WriteLine($"残高: {account.GetBalance()}円");

// account.balance = 999999;   // コンパイルエラー: private なので外から触れない

class BankAccount
{
    private int balance;

    public void Deposit(int amount)
    {
        if (amount <= 0) return;
        balance += amount;
    }

    public void Withdraw(int amount)
    {
        if (amount <= 0 || amount > balance)
        {
            Console.WriteLine("引き出せません");
            return;
        }
        balance -= amount;
    }

    public int GetBalance()
    {
        return balance;
    }
}
