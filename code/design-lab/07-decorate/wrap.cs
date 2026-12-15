ILabel plain = new CountLabel();
ILabel a = new Frame(new Mark(plain));
ILabel b = new Mark(new Frame(plain));
Console.WriteLine(a.Text(2));
Console.WriteLine(b.Text(2));
Console.WriteLine(plain.Text(2));

interface ILabel { string Text(int n); }

class CountLabel : ILabel
{
    public string Text(int n) => $"{n}枚";
}

class Mark(ILabel inner) : ILabel
{
    public string Text(int n) => "丘 " + inner.Text(n);
}

class Frame(ILabel inner) : ILabel
{
    public string Text(int n) => $"【{inner.Text(n)}】";
}
