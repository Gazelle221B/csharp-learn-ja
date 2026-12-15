(int Ms, int Light)[] log = [(0, 2), (10, 0), (30, 8), (40, 2)];
for (int i = 1; i < log.Length; i++)
{
    int dt = log[i].Ms - log[i - 1].Ms;
    Console.WriteLine($"{log[i].Ms} ms: 明るさ {log[i].Light} / 間隔 {dt} ms");
}
