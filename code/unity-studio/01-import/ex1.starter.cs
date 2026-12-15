double wanted = 0.5;              // そろえたい高さ(Unity の長さ)

Show("矢印", 128);
Show("地図", 256);
Show("時計", 512);

void Show(string name, int pixels)
{
    double now = pixels / 100.0;
    // TODO: pixels 個の点が wanted の長さになる「1 あたりの点の数」
    double needed = 100;
    Console.WriteLine(FormattableString.Invariant(
        $"{name}: 今 {now:0.00}、必要な値 {needed:0}"));
}
