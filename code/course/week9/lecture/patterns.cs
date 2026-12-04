Kit[] kits =
{
    new Kit("紙芝居", 2),
    new Kit("輪投げ", 0),
    new Kit("折り紙セット", 3)
};

foreach (Kit kit in kits)
{
    string label = kit switch
    {
        { Count: 0 } => "返却待ち",
        { Count: >= 1 and <= 2 } => "残りわずか",
        _ => "在庫あり"
    };
    Console.WriteLine($"{kit.Name}: {label}");
}

record Kit(string Name, int Count);
