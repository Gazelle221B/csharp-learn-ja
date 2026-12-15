string shown = "閉";
int rings = 0;
foreach (string action in new[] { "開", "音", "開", "閉", "閉" })
{
    if (action == "音") rings++;
    else shown = action;
    Console.WriteLine($"{shown} / {rings}回");
}
