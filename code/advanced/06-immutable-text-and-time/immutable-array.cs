using System.Collections.Immutable;

List<string> draft = ["月", "木星"];
ImmutableArray<string> printed = draft.ToImmutableArray();

// 配った後で、下書きだけを直す
draft.Add("土星");
Console.WriteLine($"下書き: {string.Join("、", draft)}");
Console.WriteLine($"配布版: {string.Join("、", printed)}");
