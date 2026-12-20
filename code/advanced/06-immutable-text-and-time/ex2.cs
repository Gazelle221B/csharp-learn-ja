using System.Text;

string[] notes = ["VEGA 明るい", "Deneb 白い", "vega 雲で見えない", "Vega また見えた"];
Console.WriteLine(Collect(notes, "Vega"));
Console.WriteLine("---");
Console.WriteLine(Collect(notes, "DENEB"));

string Collect(string[] lines, string star)
{
    var result = new StringBuilder();
    foreach (string line in lines)
    {
        if (line.StartsWith(star, StringComparison.OrdinalIgnoreCase))
        {
            result.Append("- ").AppendLine(line);
        }
    }
    result.Append("おわり");
    return result.ToString();
}
