// 花瓶のファイルには、高さが 30 と書いてある
Show("A cm のファイル", 0.01, 1, 1);
Show("B m と読み違え", 1, 1, 1);
Show("C 置いた後に 2 倍", 0.01, 1, 2);
Show("D 係数も Scale も 2", 0.01, 2, 2);

void Show(string name, double unit, double factor, double scale)
{
    double height = 30 * unit * factor * scale;
    Console.WriteLine(FormattableString.Invariant(
        $"{name}: {height:0.00} m"));
}
