using System.Collections.Concurrent;
using System.Globalization;
using System.Text.Json;
using Microsoft.CodeAnalysis;
using Microsoft.CodeAnalysis.CSharp;

// Compile every exercise answer of one test file with one SDK load. Node runs each emitted program separately.
// Usage: ExerciseCheck <jobs.json> <results.json>. Programs go to <name>/<name>.dll in the current directory.
var symbols = File.ReadAllLines(Path.Combine(AppContext.BaseDirectory, "symbols.txt")).Where(symbol => symbol != "");
var parseOptions = CSharpParseOptions.Default.WithPreprocessorSymbols(symbols);
// An exercise may declare its own Console, so the setup code spells out every name from global::.
var imports = CSharpSyntaxTree.ParseText("""
    global using global::System;
    global using global::System.Collections.Generic;
    global using global::System.IO;
    global using global::System.Linq;
    global using global::System.Net.Http;
    global using global::System.Threading;
    global using global::System.Threading.Tasks;
    file static class ConsoleSetup
    {
        [global::System.Runtime.CompilerServices.ModuleInitializer]
        internal static void Init()
        {
            global::System.Console.InputEncoding = global::System.Console.OutputEncoding = new global::System.Text.UTF8Encoding(false);
        }
    }
    """, parseOptions, "__GlobalUsings.g.cs");
var references = File.ReadAllLines(Path.Combine(AppContext.BaseDirectory, "references.txt"))
    .Select(path => MetadataReference.CreateFromFile(path)).ToArray();
var options = new CSharpCompilationOptions(OutputKind.ConsoleApplication, nullableContextOptions: NullableContextOptions.Enable);
var jobs = JsonSerializer.Deserialize<Job[]>(File.ReadAllText(args[0]))!;
var results = new ConcurrentDictionary<string, Result>();
Parallel.ForEach(jobs, job =>
{
    var tree = CSharpSyntaxTree.ParseText(job.code, parseOptions, job.name + ".cs");
    var compilation = CSharpCompilation.Create(job.name, [imports, tree], references, options);
    using var stream = new MemoryStream();
    var errors = Compile(compilation, stream);
    if (errors.Length == 0)
    {
        // A program without .deps.json loads every .dll next to it, so each one gets its own directory.
        Directory.CreateDirectory(job.name);
        File.WriteAllBytes(Path.Combine(job.name, job.name + ".dll"), stream.ToArray());
    }
    results[job.name] = new Result(errors.Length == 0, string.Concat(errors.Select(error => Format(error) + "\n")));
});
File.WriteAllText(args[1], JsonSerializer.Serialize(results));

// Like csc, stop after the first stage (syntax, declarations, method bodies) that has errors.
static Diagnostic[] Compile(CSharpCompilation compilation, Stream output)
{
    var errors = Errors(compilation.GetParseDiagnostics());
    if (errors.Length == 0) errors = Errors(compilation.GetDeclarationDiagnostics());
    if (errors.Length > 0) return errors;
    var result = compilation.Emit(output);
    errors = Errors(result.Diagnostics);
    if (!result.Success && errors.Length == 0) throw new InvalidOperationException("Emit failed without an error.");
    return errors;
}

static Diagnostic[] Errors(IEnumerable<Diagnostic> diagnostics) =>
    diagnostics.Where(diagnostic => diagnostic.Severity == DiagnosticSeverity.Error).ToArray();

// file(line,col): error CS0000: message. MSBuild names the compiler when an error has no location.
static string Format(Diagnostic error) =>
    (error.Location == Location.None ? "CSC : " : "") + CSharpDiagnosticFormatter.Instance.Format(error, CultureInfo.InvariantCulture);

record Job(string name, string code);
record Result(bool ok, string log);
