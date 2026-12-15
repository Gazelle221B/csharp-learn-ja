var notes = new[] { (11, "煎茶"), (12, "紅茶"), (13, "煎茶"), (14, "煎茶") };
notes[0] = (11, "朝の煎茶");
foreach (var (id, name) in notes)
    Console.WriteLine($"{id} {name}");
