var bell = new Bell();

// TODO 2: = で入れると、前に入れた相手が消える。2 つとも登録されるように直す
bell.Rang = (sender, e) => Console.WriteLine("受付: 玄関へ向かう");
bell.Rang = (sender, e) => Console.WriteLine("記録: 呼び鈴が鳴った");

// 確かめる側(書き換えない)
Console.WriteLine("1 回目");
bell.Ring();
Console.WriteLine("2 回目");
bell.Ring();

class Bell
{
    // TODO 1: クラスの外からは、登録(+=)と解除(-=)だけをできるようにする
    public EventHandler? Rang;

    public void Ring() => Rang?.Invoke(this, EventArgs.Empty);
}
