const int MsPerSecond = 1000;
int days = 1;
// TODO: int の範囲に入っている間、days を 1 ずつ増やして計算し直す
// TODO: この掛け算は int のまま進む。long で進むように直す
long ms = days * 24 * 60 * 60 * MsPerSecond;
Console.WriteLine($"{days - 1} 日までは int に入る");
Console.WriteLine($"{days} 日は {ms} ミリ秒で、上限の {int.MaxValue} を超える");
