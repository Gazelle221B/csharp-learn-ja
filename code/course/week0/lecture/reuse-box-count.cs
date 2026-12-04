int apricotBoxes = CountFullBoxes(19, 6);
int appleBoxes = CountFullBoxes(10, 4);

Console.WriteLine($"あんず: {apricotBoxes}箱");
Console.WriteLine($"りんご: {appleBoxes}箱");
Console.WriteLine($"満杯の箱の合計: {apricotBoxes + appleBoxes}箱");

static int CountFullBoxes(int jars, int jarsPerBox)
{
    return jars / jarsPerBox;
}
