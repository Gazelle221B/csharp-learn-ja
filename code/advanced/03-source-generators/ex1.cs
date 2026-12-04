using System.Text.RegularExpressions;

var rule = Ticket.Rule();
Console.WriteLine(rule.IsMatch("U-12"));
Console.WriteLine(rule.IsMatch("U-1"));

partial class Ticket
{
    public static partial Regex Rule();
}

partial class Ticket
{
    public static partial Regex Rule() => new Regex(@"\AU-[0-9][0-9]\z");
}
