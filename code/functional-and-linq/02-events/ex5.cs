var bell = new Bell();

bell.Rang += (sender, e) => Console.WriteLine("受付: 玄関へ向かう");
bell.Rang += (sender, e) => Console.WriteLine("記録: 呼び鈴が鳴った");

// 確かめる側(書き換えない)
Console.WriteLine("1 回目");
bell.Ring();
Console.WriteLine("2 回目");
bell.Ring();

class Bell
{
    public event EventHandler? Rang;

    public void Ring() => Rang?.Invoke(this, EventArgs.Empty);
}
