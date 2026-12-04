using System.Text.RegularExpressions;

var lockerCode = new Regex(@"\AK-[0-9][0-9]\z");
Console.WriteLine(lockerCode.IsMatch("K-07"));
Console.WriteLine(lockerCode.IsMatch("K-107"));
