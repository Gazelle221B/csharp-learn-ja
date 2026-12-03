var source = new Source();

// ラムダ式を += と -= で別々に書くと、別のオブジェクトなので解除できない
source.Fired += (s, e) => Console.WriteLine("ラムダ式 A");
source.Fired -= (s, e) => Console.WriteLine("ラムダ式 A");

// 解除したいなら、変数に入れて同じ値を渡す
EventHandler handler = (s, e) => Console.WriteLine("ラムダ式 B");
source.Fired += handler;
source.Fired -= handler;

source.Fire();

class Source
{
    public event EventHandler? Fired;

    public void Fire() => Fired?.Invoke(this, EventArgs.Empty);
}
