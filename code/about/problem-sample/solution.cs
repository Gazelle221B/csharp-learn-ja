int count = 0;

if (File.Exists("entries.txt"))
{
    foreach (string line in File.ReadLines("entries.txt"))
    {
        if (!string.IsNullOrWhiteSpace(line)) count++;
    }
}
else
{
    while (Console.ReadLine() is string line)
    {
        if (!string.IsNullOrWhiteSpace(line)) count++;
    }
}

Console.WriteLine(count);
