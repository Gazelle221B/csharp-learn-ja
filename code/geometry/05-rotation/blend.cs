int from = 350, to = 10;
int raw = to - from;
int delta = ((raw + 180) % 360 + 360) % 360 - 180;
for (int i = 0; i <= 4; i++)
{
    double t = i / 4.0;
    double direct = from + raw * t;
    double shortWay = (from + delta * t + 360) % 360;
    Console.WriteLine($"直に {direct}度 / 短い側 {shortWay}度");
}
