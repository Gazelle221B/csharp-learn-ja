foreach (string[] order in new[] {
    new[] { "青", "赤" }, new[] { "赤", "青" }
})
{
    string light = "白";
    foreach (string choice in order)
        light = choice;
    Console.WriteLine($"{string.Join("→", order)} なら {light}");
}
