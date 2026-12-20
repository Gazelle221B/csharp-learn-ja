using System.Collections.Frozen;

string[] words = ["Orion-7", "Lyra-2"];
FrozenSet<string> passwords =
    words.ToFrozenSet(StringComparer.OrdinalIgnoreCase);

Console.WriteLine(passwords.Contains("lyra-2"));
Console.WriteLine(passwords.Contains("lyra2"));
