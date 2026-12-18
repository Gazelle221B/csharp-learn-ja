var door = new Door();

// TODO: Opened イベントを購読して、開くたびに「ドアが開いた」と表示する
// door.Opened += ...

// 確かめる側(書き換えない)。開けた回数だけ、合図のすぐ後に表示される
Console.WriteLine("1 回目");
door.Open();
Console.WriteLine("2 回目");
door.Open();
Console.WriteLine("おしまい");

class Door
{
    public event EventHandler? Opened;

    public void Open() => Opened?.Invoke(this, EventArgs.Empty);
}
