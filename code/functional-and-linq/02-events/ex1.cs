var door = new Door();

door.Opened += (sender, e) => Console.WriteLine("ドアが開いた");

door.Open();
door.Open();

class Door
{
    public event EventHandler? Opened;

    public void Open() => Opened?.Invoke(this, EventArgs.Empty);
}
