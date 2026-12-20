using System.Text;

string[] notes = ["VEGA 明るい", "Deneb 白い", "vega 雲で見えない", "Vega また見えた"];
Console.WriteLine(Collect(notes, "Vega"));
Console.WriteLine("---");
Console.WriteLine(Collect(notes, "DENEB"));

string Collect(string[] lines, string star)
{
    var result = new StringBuilder();
    // TODO: star で始まる行だけを「- 」に続けて1行ずつ足す。大文字と小文字は区別しない
    result.Append("おわり");
    return result.ToString();
}
