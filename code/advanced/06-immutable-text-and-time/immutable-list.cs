using System.Collections.Immutable;

ImmutableList<string> tools = ["星図", "赤いライト"];
ImmutableList<string> winter = tools.Add("毛布");

Console.WriteLine($"元の表: {string.Join("、", tools)}");
Console.WriteLine($"冬の表: {string.Join("、", winter)}");
