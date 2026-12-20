var tag = new AsyncLocal<string>();
tag.Value = "店長";

await RepairAsync();
Console.WriteLine($"async メソッドの後: {tag.Value}");

Rename();
Console.WriteLine($"普通のメソッドの後: {tag.Value}");

async Task RepairAsync()
{
    Console.WriteLine($"受け取った名札: {tag.Value}");
    tag.Value = "A-1";
    await Task.Delay(1);
    Console.WriteLine($"待った後の名札: {tag.Value}");
}

void Rename()
{
    tag.Value = "係員";
}
