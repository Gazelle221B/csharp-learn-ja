Drink tea = new Drink("お茶");
// TODO 2: コーラは L で氷なし、水は氷なしにする({ } を使う)
Drink cola = new Drink("コーラ");
Drink water = new Drink("水");

tea.Show();
cola.Show();
water.Show();

class Drink
{
    public string Name = "";
    public string Size = "M";
    public bool Ice = true;

    public Drink(string name)
    {
        // TODO 1: 受け取った名前を保存する
    }

    public void Show()
    {
        string ice = Ice ? "氷あり" : "氷なし";
        Console.WriteLine($"{Name}: {Size} {ice}");
    }
}
