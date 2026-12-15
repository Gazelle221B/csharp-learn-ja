// 以前は openHour、今は startHour という名前の欄
var before = new Dictionary<string, int> { ["openHour"] = 9 };
var after = new Dictionary<string, int>
{
    ["startHour"] = 10,
    ["openHour"] = 9,
};
var empty = new Dictionary<string, int>();

Console.WriteLine($"名前を変える前の保存: {Load(before)} 時");
Console.WriteLine($"変えた後の保存: {Load(after)} 時");
Console.WriteLine($"保存なし: {Load(empty)} 時");

int Load(Dictionary<string, int> saved)
{
    if (saved.TryGetValue("startHour", out int now)) return now;
    if (saved.TryGetValue("openHour", out int old)) return old;
    return 8;                     // コードに書いた最初の値
}
