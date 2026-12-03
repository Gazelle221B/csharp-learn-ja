var thermo = new Thermometer();
thermo.TemperatureChanged += (sender, e) =>
    Console.WriteLine($"{e.Old} 度 -> {e.New} 度");

thermo.Set(20);
thermo.Set(20); // 変化なしなので通知されない
thermo.Set(23);

// 通知したい情報は EventArgs を継承したクラスにまとめる
class TemperatureChangedEventArgs(int old, int @new) : EventArgs
{
    public int Old { get; } = old;
    public int New { get; } = @new;
}

class Thermometer
{
    private int _value;

    public event EventHandler<TemperatureChangedEventArgs>? TemperatureChanged;

    public void Set(int value)
    {
        if (value == _value) return;
        var old = _value;
        _value = value;
        OnTemperatureChanged(new TemperatureChangedEventArgs(old, value));
    }

    // 発生させる処理を専用メソッドにするのが定番の書き方
    protected virtual void OnTemperatureChanged(TemperatureChangedEventArgs e)
    {
        TemperatureChanged?.Invoke(this, e);
    }
}
