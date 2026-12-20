using System.Collections.Immutable;

ImmutableList<string> first = ["アキ", "ソラ"];
ImmutableList<string> second = AddGuest(first, "レン");
ImmutableList<string> third = AddGuest(second, "ソラ");

Console.WriteLine($"1つ目の版: {string.Join("、", first)}");
Console.WriteLine($"2つ目の版: {string.Join("、", second)}");
Console.WriteLine($"3つ目の版: {string.Join("、", third)}");

ImmutableList<string> AddGuest(ImmutableList<string> guests, string name)
{
    if (!guests.Contains(name))
    {
        return guests.Add(name);
    }
    return guests;
}
