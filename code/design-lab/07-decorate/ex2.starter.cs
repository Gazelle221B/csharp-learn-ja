ILabel plain = new CountLabel();
ILabel a = new Frame(new Bag(plain));
ILabel b = new Bag(new Frame(plain));
Console.WriteLine(a.Text(1));
Console.WriteLine(b.Text(3));

class Bag(ILabel inner) : ILabel
{
    // TODO: 内側から受け取った文字に「 袋付」を足す
    public string Text(int n) => "";
}

interface ILabel { string Text(int n); }

class CountLabel : ILabel
{
    public string Text(int n) => $"{n}枚";
}

class Frame(ILabel inner) : ILabel
{
    public string Text(int n) => $"【{inner.Text(n)}】";
}
