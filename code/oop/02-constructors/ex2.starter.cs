Ticket normal = new Ticket("映画", 1800, 2);
Ticket single = new Ticket("展覧会", 1200);
Ticket talk = new Ticket("朗読会", 500);
Ticket free = new Ticket("試写会");

normal.Show();
single.Show();
talk.Show();
free.Show();

class Ticket
{
    public string Event;
    public int Price;
    public int Seats;

    public Ticket(string eventName, int price, int seats)
    {
        Event = eventName;
        Price = price;
        Seats = seats;
    }

    // TODO 1: 席数を省いたら 1 席になるように、: this(...) を直す
    public Ticket(string eventName, int price) : this(eventName, 0, 0)
    {
    }

    // TODO 2: 価格も省いたら 0 円になるように、すぐ上の
    //         コンストラクターに任せる
    public Ticket(string eventName) : this("", 0, 0)
    {
    }

    public void Show()
    {
        Console.WriteLine($"{Event}: {Price}円 {Seats}席 合計 {Price * Seats}円");
    }
}
