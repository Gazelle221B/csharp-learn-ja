string reserved = "Orion-7";
string typed = "ORION-7";

Console.WriteLine(reserved == typed);
Console.WriteLine(reserved.Equals(typed, StringComparison.Ordinal));
Console.WriteLine(reserved.Equals(typed, StringComparison.OrdinalIgnoreCase));
