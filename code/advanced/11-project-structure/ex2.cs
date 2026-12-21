// 確かめる側(書き換えない)
Show("net10.0", null);
Show("net9.0", null);
Show("net8.0", null);
Show("net9.0", 12);
Show("net10.0", 13);
Show("net10.0", 12);

static void Show(string framework, int? langVersion)
{
    Console.WriteLine(langVersion is null ? framework : $"{framework} LangVersion={langVersion}");
    int csharp = CSharpVersion(framework, langVersion);
    Console.WriteLine($"  C# {csharp}");
    Console.WriteLine($"  field: {(csharp >= 14 ? "書ける" : "書けない")}");
    Console.WriteLine($"  Lock: {(HasLock(framework, langVersion) ? "ある" : "ない")}");
}

// LangVersion を書いたときはその版。書かないときは、選んだ .NET の既定の版
static int CSharpVersion(string framework, int? langVersion)
{
    if (langVersion is int chosen)
    {
        return chosen;
    }
    return framework switch
    {
        "net8.0" => 12,
        "net9.0" => 13,
        _ => 14,
    };
}

// 型があるかは、選んだ .NET の部品で決まる。LangVersion は関係ない
static bool HasLock(string framework, int? langVersion)
{
    return framework is "net9.0" or "net10.0";
}
