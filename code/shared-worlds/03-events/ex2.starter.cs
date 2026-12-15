string shown = "閉";
int rings = 0;
foreach (string action in new[] { "開", "音", "開", "閉", "閉" })
{
    // TODO: 音の合図と表示の指定で、変える値を分ける
    Console.WriteLine($"{shown} / {rings}回");
}
