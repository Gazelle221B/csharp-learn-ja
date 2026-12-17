foreach (int t in new[] { -5, -1, 0, 12, 19, 20, 25, 29, 30, 37 })
{
    Console.WriteLine($"{t}: {Feel(t)}");
}

string Feel(int t) => t switch
{
    < 0 => "凍える",
    < 20 => "涼しい",
    < 30 => "快適",
    _ => "暑い",
};
