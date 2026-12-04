var door = new Door();

// TODO: Opened イベントを購読して「ドアが開いた」と表示する
// door.Opened += ...

door.Open();
door.Open();

class Door
{
    public event EventHandler? Opened;

    public void Open() => Opened?.Invoke(this, EventArgs.Empty);
}
