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

// TODO: コンパイラが使う C# の版を返す
static int CSharpVersion(string framework, int? langVersion)
{
    return 14;
}

// TODO: System.Threading.Lock 型があるかを返す
static bool HasLock(string framework, int? langVersion)
{
    return true;
}
