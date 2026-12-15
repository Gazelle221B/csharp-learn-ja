const int MsPerSecond = 1000;
int days = 1;
long ms = days * 24L * 60 * 60 * MsPerSecond;
while (ms <= int.MaxValue)
{
    days++;
    ms = days * 24L * 60 * 60 * MsPerSecond;
}
Console.WriteLine($"{days - 1} 日までは int に入る");
Console.WriteLine($"{days} 日は {ms} ミリ秒で、上限の {int.MaxValue} を超える");
