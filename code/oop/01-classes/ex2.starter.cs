Wallet w = new Wallet();
w.Add(500);
w.Add(300);
w.Pay(200);
w.Show();

w.Pay(601);         // 残高より 1 円多い
w.Show();

w.Pay(600);         // 残高とちょうど同じ
w.Show();

w.Pay(1);           // 残高が 0 円のとき
w.Show();

class Wallet
{
    public int Balance;

    public void Add(int amount)
    {
        Balance += amount;
    }

    public void Pay(int amount)
    {
        // TODO: 残高が足りないときは「残高不足」と表示して終わる。
        //       足りるときは Balance から amount を引く
    }

    public void Show()
    {
        Console.WriteLine($"残高: {Balance}円");
    }
}
