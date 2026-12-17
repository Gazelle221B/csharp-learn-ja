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
        // TODO 1: このカードのスタンプを 1 個増やす
    }

    public void Show()
    {
        // TODO 2: 「名前: 数 個」の形で表示する
        Console.WriteLine(Name);
    }
}
