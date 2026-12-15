string owner = "東";
int version = 4;
string light = "白";
var requests = new[] { ("西", 4, "赤"), ("東", 4, "青") };

foreach (var (from, basis, choice) in requests)
{
    if (basis != version)
    {
        Console.WriteLine($"{from}に版{version}を案内");
        continue;
    }
    light = choice;
    version++;
    Console.WriteLine($"{owner}が{from}の希望を採用 版{version} {light}");
}
