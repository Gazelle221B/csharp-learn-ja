string light = "白";
var rings = new Dictionary<string, int> { ["東"] = 0 };
foreach (string action in new[] { "青", "音", "西が入室", "音" })
{
    if (action == "西が入室")
        rings.Add("西", 0);
    else if (action == "音")
    {
        foreach (string seat in rings.Keys.ToArray())
            rings[seat]++;
    }
    else
        light = action;
}
foreach (string seat in new[] { "東", "西" })
    Console.WriteLine($"{seat} {light} 音{rings[seat]}回");
