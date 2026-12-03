// protected: 外からは見えないが、派生クラスの中からは使える
Savings s = new Savings(1000);
s.AddInterest();
Console.WriteLine($"残高: {s.Balance}円");

// s.balance = 0;     // コンパイルエラー: protected なので外からは使えない

class Account
{
    protected int balance;      // 派生クラスにだけ見せる

    public Account(int initial)
    {
        balance = initial;
    }

    public int Balance => balance;

    public string Summary()
    {
        return $"口座残高 {balance}円";
    }
}

class Savings : Account
{
    public Savings(int initial) : base(initial)
    {
    }

    public void AddInterest()
    {
        balance += balance * 2 / 100;       // 派生クラスから protected を使う
        // base. で、基底クラスのメソッドを明示して呼べる
        Console.WriteLine(base.Summary());
    }
}
