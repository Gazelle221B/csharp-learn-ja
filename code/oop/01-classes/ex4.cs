StampCard aki = new StampCard();
StampCard ren = new StampCard();
aki.Name = "アキ";
ren.Name = "レン";

aki.Press();
aki.Press();
ren.Press();
aki.Press();
aki.Show();
ren.Show();

ren.Press();        // レンのカードだけが変わる
aki.Show();
ren.Show();

class StampCard
{
    public string Name = "";
    public int Stamps;

    public void Press()
    {
        Stamps++;
    }

    public void Show()
    {
        Console.WriteLine($"{Name}: {Stamps} 個");
    }
}
