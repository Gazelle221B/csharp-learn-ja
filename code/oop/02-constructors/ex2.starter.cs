Ticket normal = new Ticket("映画", 1800, 2);
Ticket single = new Ticket("展覧会", 1200);
Ticket free = new Ticket("試写会");

normal.Show();
single.Show();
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

    // TODO: (eventName, price) を受け取り、席数を 1 にして
    //       上のコンストラクターに処理を任せる (: this(...) を使う)
    public Ticket(string eventName, int price) : this(eventName, price, 0)
    {
    }

    // TODO: (eventName) だけを受け取り、価格を 0 にして
    //       2 つ目のコンストラクターに処理を任せる
    public Ticket(string eventName) : this(eventName, 0, 0)
    {
    }

    public void Show()
    {
        Console.WriteLine($"{Event}: {Price}円 {Seats}席 合計 {Price * Seats}円");
    }
}
