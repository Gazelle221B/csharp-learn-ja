using System.Collections.Immutable;

ImmutableDictionary<string, int> first =
    ImmutableDictionary<string, int>.Empty
        .Add("望遠鏡A", 4)
        .Add("望遠鏡B", 6);
ImmutableDictionary<string, int> second = first.SetItem("望遠鏡A", 3);

Console.WriteLine($"1つ目の版: {first["望遠鏡A"]} 人");
Console.WriteLine($"2つ目の版: {second["望遠鏡A"]} 人");
