var timer = new Ticker();

timer.Ticked += Log;
timer.Ticked += Beep;

Console.WriteLine("-- 2 つ購読 --");
timer.Tick();

// -= で解除する。購読した順に呼ばれることも確認できる
timer.Ticked -= Log;
Console.WriteLine("-- Log を解除 --");
timer.Tick();

timer.Ticked -= Beep;
Console.WriteLine("-- 全部解除 --");
timer.Tick(); // 購読者が 0 人でも、?.Invoke なら例外にならない
Console.WriteLine("終了");

static void Log(object? sender, EventArgs e) => Console.WriteLine("  Log");
static void Beep(object? sender, EventArgs e) => Console.WriteLine("  Beep");

class Ticker
{
    public event EventHandler? Ticked;

    public void Tick() => Ticked?.Invoke(this, EventArgs.Empty);
}
