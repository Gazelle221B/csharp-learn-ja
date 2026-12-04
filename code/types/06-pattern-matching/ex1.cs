foreach (int t in new[] { -5, 0, 12, 25, 37 })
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
