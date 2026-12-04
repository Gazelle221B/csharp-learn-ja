string weightText = Console.ReadLine() ?? "";
string fragileText = Console.ReadLine() ?? "";

if (!int.TryParse(weightText, out int weight) || weight < 1 || weight > 20000
    || (fragileText != "yes" && fragileText != "no"))
{
    Console.WriteLine("入力エラー");
    return;
}

Parcel parcel = new Parcel(weight, fragileText == "yes");
string lane = parcel switch
{
    { Fragile: true } => "手渡し窓口",
    { Weight: <= 1000 } => "小箱レーン",
    { Weight: <= 5000 } => "中箱レーン",
    _ => "大箱レーン"
};
Console.WriteLine(lane);

record Parcel(int Weight, bool Fragile);
