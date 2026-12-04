int jars = 19;
int jarsPerBox = 6;
int fullBoxes = jars / jarsPerBox;
int looseJars = jars % jarsPerBox;

Console.WriteLine($"満杯の箱: {fullBoxes}箱");
Console.WriteLine($"ばらのびん: {looseJars}本");
Console.WriteLine($"箱に入ったびん: {fullBoxes * jarsPerBox}本");
