using System.Text.RegularExpressions;

string[] labels = { "K-042", "K-42", "前K-042後", "K-０４２" };
foreach (string label in labels)
{
    bool valid = Regex.IsMatch(label, @"\AK-[0-9]{3}\z");
    Console.WriteLine($"{label} → {(valid ? "使えます" : "書き直してください")}");
}
