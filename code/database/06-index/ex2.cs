var teas = new Dictionary<int, string>
{
    [1] = "煎茶", [2] = "紅茶", [3] = "ほうじ茶"
};
var cache = new Dictionary<int, string>(teas);
teas[1] = "朝の煎茶";
cache.Remove(1);
foreach (int key in new[] { 1, 2, 1 })
{
    if (!cache.ContainsKey(key))
    {
        Console.WriteLine($"再読込 {key}");
        cache[key] = teas[key];
    }
    Console.WriteLine(cache[key]);
}
