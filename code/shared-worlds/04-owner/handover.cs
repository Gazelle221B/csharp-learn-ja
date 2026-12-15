string owner = "東";
string light = "赤";
int version = 5;

owner = "西";
var writes = new[] { ("東", 6, "青"), ("西", 6, "緑") };
foreach (var (from, next, choice) in writes)
{
    if (from != owner || next != version + 1)
    {
        Console.WriteLine($"{from}を見送り 版{version} {light}");
        continue;
    }
    light = choice;
    version = next;
    Console.WriteLine($"{from}が確定 版{version} {light}");
}
