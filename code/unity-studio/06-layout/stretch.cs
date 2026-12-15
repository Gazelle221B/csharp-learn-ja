Show("帯(左右に伸びる)", 0.0, 1.0, 0, -40, 0.5);
Show("札 左が基準", 0.5, 0.5, 0, 160, 0.0);
Show("札 中央が基準", 0.5, 0.5, 0, 160, 0.5);
Show("札 右が基準", 0.5, 0.5, 0, 160, 1.0);

// 親の幅は 400。left と right は親の左端から測る
void Show(string name, double min, double max,
    double pos, double delta, double pivot)
{
    double left = 400 * min + pos - delta * pivot;
    double right = 400 * max + pos + delta * (1 - pivot);
    Console.WriteLine($"{name}: {left:0} から {right:0}");
}
