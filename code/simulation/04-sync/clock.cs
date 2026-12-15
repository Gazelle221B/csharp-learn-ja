(int Stamp, int Angle)[] log = [(120, 20), (100, 0), (140, 60)];
int start = 100;
foreach (var row in log.OrderBy(row => row.Stamp))
{
    int time = row.Stamp - start;
    Console.WriteLine($"{time} ms: {row.Angle} 度");
}
