using System.Text.Json;
using Microsoft.CodeAnalysis;
using Microsoft.CodeAnalysis.CSharp;
using Microsoft.CodeAnalysis.CSharp.Syntax;

// Compile the whole batch with one SDK load. Node runs each emitted program separately.
var imports = CSharpSyntaxTree.ParseText("""
    global using System;
    global using System.Collections.Generic;
    global using System.IO;
    global using System.Linq;
    global using System.Net.Http;
    global using System.Threading;
    global using System.Threading.Tasks;
    static class ConsoleSetup
    {
        [System.Runtime.CompilerServices.ModuleInitializer]
        public static void Init()
        {
            Console.InputEncoding = Console.OutputEncoding = new System.Text.UTF8Encoding(false);
        }
    }
    """);
var references = ((string)AppContext.GetData("TRUSTED_PLATFORM_ASSEMBLIES")!)
    .Split(Path.PathSeparator).Select(path => MetadataReference.CreateFromFile(path)).ToArray();
var options = new CSharpCompilationOptions(OutputKind.ConsoleApplication, nullableContextOptions: NullableContextOptions.Enable);
var jobs = JsonSerializer.Deserialize<Job[]>(File.ReadAllText(args[0]))!;
foreach (var job in jobs)
{
    var tree = CSharpSyntaxTree.ParseText(job.code);
    if (job.ranges != null)
    {
        var spans = tree.GetRoot().DescendantNodes().Where(node =>
            node is StatementSyntax or FieldDeclarationSyntax or MethodDeclarationSyntax or AccessorDeclarationSyntax)
            .Select(statement => statement.GetLocation().GetLineSpan())
            .Select(span => (span.StartLinePosition.Line, span.EndLinePosition.Line)).ToHashSet();
        foreach (var range in job.ranges)
            if (!spans.Contains((range.start, range.end)))
                Console.WriteLine($"{job.name} partial {range.start + 1}-{range.end + 1}");
    }
    var compilation = CSharpCompilation.Create(job.name, [imports, tree], references, options);
    using var stream = new MemoryStream();
    var result = compilation.Emit(stream);
    if (result.Success)
        File.WriteAllBytes(job.name + ".dll", stream.ToArray());
    else if (job.ranges != null)
        Console.WriteLine($"{job.name} error {result.Diagnostics.First(d => d.Severity == DiagnosticSeverity.Error)}");
}

record Job(string name, string code, Range[]? ranges);
record Range(int start, int end);
