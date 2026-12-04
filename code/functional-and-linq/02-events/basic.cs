var button = new Button("送信");

// += で購読(登録)する。発生したときに、渡したメソッドが呼ばれる
button.Clicked += OnClicked;
button.Clicked += (sender, e) => Console.WriteLine("  ラムダ式の購読者も呼ばれた");

button.Click();
button.Click();

static void OnClicked(object? sender, EventArgs e)
{
    var b = (Button)sender!;
    Console.WriteLine($"{b.Label} ボタンが押された");
}

class Button(string label)
{
    public string Label { get; } = label;

    // event を付けると、外部からは += と -= しかできなくなる
    public event EventHandler? Clicked;

    public void Click()
    {
        Console.WriteLine("Click() を呼んだ");
        Clicked?.Invoke(this, EventArgs.Empty);
    }
}
