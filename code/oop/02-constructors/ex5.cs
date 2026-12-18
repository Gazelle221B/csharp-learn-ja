Drink tea = new Drink("お茶");
Drink cola = new Drink("コーラ") { Size = "L", Ice = false };
Drink water = new Drink("水") { Ice = false };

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
        Name = name;
    }

    public void Show()
    {
        string ice = Ice ? "氷あり" : "氷なし";
        Console.WriteLine($"{Name}: {Size} {ice}");
    }
}
