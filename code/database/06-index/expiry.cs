var teas = new Dictionary<int, string>
{
    [1] = "煎茶", [2] = "紅茶", [3] = "ほうじ茶"
};
string saved = teas[1];
int until = 5;
teas[1] = "朝の煎茶";
foreach (int minute in new[] { 4, 5, 6 })
{
    if (minute >= until)
    {
        saved = teas[1];
        until = minute + 5;
    }
    Console.WriteLine($"{minute} 分 {saved}");
}
