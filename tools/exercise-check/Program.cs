using System.Collections.Concurrent;
using System.Collections.Immutable;
using System.Globalization;
using System.Reflection;
using System.Text;
using System.Text.Json;
using Microsoft.CodeAnalysis;
using Microsoft.CodeAnalysis.CSharp;
using Microsoft.CodeAnalysis.Diagnostics;
using Microsoft.CodeAnalysis.Emit;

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
    """, parseOptions, "__GlobalUsings.g.cs", Encoding.UTF8);
var references = File.ReadAllLines(Path.Combine(AppContext.BaseDirectory, "references.txt"))
    .Select(path => MetadataReference.CreateFromFile(path)).ToArray();
// The SDK turns these warnings into errors (/warnaserror+:NU1605,SYSLIB0011).
var options = new CSharpCompilationOptions(OutputKind.ConsoleApplication, nullableContextOptions: NullableContextOptions.Enable,
    specificDiagnosticOptions: [new("NU1605", ReportDiagnostic.Error), new("SYSLIB0011", ReportDiagnostic.Error)]);
// dotnet build also runs the SDK's source generators ([GeneratedRegex], [JsonSerializable]) and analyzers.
// Only errors matter here, so analyzers that never report one by default are left out.
var loader = new AnalyzerLoader();
var analyzerFiles = File.ReadAllLines(Path.Combine(AppContext.BaseDirectory, "analyzers.txt")).Where(path => path != "")
    .Select(path => new AnalyzerFileReference(path, loader)).ToArray();
foreach (var file in analyzerFiles)
    file.AnalyzerLoadFailed += (_, failure) => throw new InvalidOperationException($"{file.FullPath}: {failure.Message}", failure.Exception);
var generators = analyzerFiles.SelectMany(file => file.GetGenerators(LanguageNames.CSharp)).ToArray();
var analyzers = analyzerFiles.SelectMany(file => file.GetAnalyzers(LanguageNames.CSharp))
    .Where(analyzer => analyzer.SupportedDiagnostics.Any(rule => rule.IsEnabledByDefault && rule.DefaultSeverity == DiagnosticSeverity.Error))
    .ToImmutableArray();
var jobs = JsonSerializer.Deserialize<Job[]>(File.ReadAllText(args[0]))!;
var results = new ConcurrentDictionary<string, Result>();
Parallel.ForEach(jobs, job =>
{
    var tree = CSharpSyntaxTree.ParseText(job.code, parseOptions, job.path ?? job.name + ".cs", Encoding.UTF8);
    // Like MSBuild, put this file after the source, so a duplicate attribute (CS0579) is reported here.
    var info = CSharpSyntaxTree.ParseText(AssemblyInfo(job.path is null ? job.name : Path.GetFileNameWithoutExtension(job.path)),
        parseOptions, job.name + ".AssemblyInfo.cs", Encoding.UTF8);
    var compilation = CSharpCompilation.Create(job.name, [imports, tree, info], references, options);
    using var stream = new MemoryStream();
    // Line numbers in stack traces help only when the source is a real file.
    var errors = Compile(compilation, stream, job.path is null ? null : new EmitOptions(debugInformationFormat: DebugInformationFormat.Embedded));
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
Diagnostic[] Compile(CSharpCompilation source, Stream output, EmitOptions? emitOptions)
{
    var errors = Errors(source.GetParseDiagnostics());
    if (errors.Length > 0) return errors;
    CSharpGeneratorDriver.Create(generators.AsEnumerable(), parseOptions: parseOptions)
        .RunGeneratorsAndUpdateCompilation(source, out var compilation, out var generated);
    errors = [.. Errors(generated), .. Errors(compilation.GetDeclarationDiagnostics())];
    if (errors.Length > 0) return errors;
    var result = compilation.Emit(output, options: emitOptions);
    errors = Errors(result.Diagnostics);
    if (!result.Success && errors.Length == 0) throw new InvalidOperationException("Emit failed without an error.");
    if (errors.Length > 0 || analyzers.IsEmpty) return errors;
    return Errors(compilation.WithAnalyzers(analyzers).GetAnalyzerDiagnosticsAsync().GetAwaiter().GetResult());
}

// The attributes the SDK adds to every program. Update them together with TargetFramework in ExerciseCheck.csproj.
static string AssemblyInfo(string name)
{
    var title = SymbolDisplay.FormatLiteral(name, quote: true);
    return $"""
        [assembly: global::System.Runtime.Versioning.TargetFrameworkAttribute(".NETCoreApp,Version=v10.0", FrameworkDisplayName = ".NET 10.0")]
        [assembly: global::System.Reflection.AssemblyCompanyAttribute({title})]
        [assembly: global::System.Reflection.AssemblyConfigurationAttribute("Debug")]
        [assembly: global::System.Reflection.AssemblyFileVersionAttribute("1.0.0.0")]
        [assembly: global::System.Reflection.AssemblyInformationalVersionAttribute("1.0.0")]
        [assembly: global::System.Reflection.AssemblyProductAttribute({title})]
        [assembly: global::System.Reflection.AssemblyTitleAttribute({title})]
        [assembly: global::System.Reflection.AssemblyVersionAttribute("1.0.0.0")]
        """;
}

static Diagnostic[] Errors(IEnumerable<Diagnostic> diagnostics) =>
    diagnostics.Where(diagnostic => diagnostic.Severity == DiagnosticSeverity.Error).ToArray();

// file(line,col): error CS0000: message. MSBuild names the compiler when an error has no location.
static string Format(Diagnostic error) =>
    (error.Location == Location.None ? "CSC : " : "") + CSharpDiagnosticFormatter.Instance.Format(error, CultureInfo.InvariantCulture);

record Job(string name, string code, string? path = null);
record Result(bool ok, string log);

class AnalyzerLoader : IAnalyzerAssemblyLoader
{
    public void AddDependencyLocation(string fullPath) { }
    public Assembly LoadFromPath(string fullPath) => Assembly.LoadFrom(fullPath); // Also finds dependencies in the same directory.
}
