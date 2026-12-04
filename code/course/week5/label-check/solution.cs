string expected = Console.ReadLine() ?? "";
string actual = Console.ReadLine() ?? "";
Console.WriteLine(Check(expected, actual));

string Check(string expected, string actual)
{
    return expected == actual ? "OK" : "NG";
}
