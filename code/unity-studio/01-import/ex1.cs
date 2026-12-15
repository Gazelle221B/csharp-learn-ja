double wanted = 0.5;              // そろえたい高さ(Unity の長さ)

Show("矢印", 128);
Show("地図", 256);
Show("時計", 512);

void Show(string name, int pixels)
{
    double now = pixels / 100.0;
    double needed = pixels / wanted;
    Console.WriteLine(FormattableString.Invariant(
        $"{name}: 今 {now:0.00}、必要な値 {needed:0}"));
}
