using System.Collections.Immutable;
using System.Diagnostics;
using System.Reflection;
using System.Reflection.Metadata;
using System.Reflection.Metadata.Ecma335;
using System.Runtime.InteropServices.JavaScript;
using System.Runtime.Versioning;
using System.Text;
using System.Text.Json;
using System.Text.Json.Serialization;
using Basic.Reference.Assemblies;
using Microsoft.CodeAnalysis;
using Microsoft.CodeAnalysis.CSharp;
using Microsoft.CodeAnalysis.CSharp.Syntax;
using Microsoft.CodeAnalysis.Emit;

namespace CSharpLearn.Runner;

internal sealed record DiagnosticItem(
    string Severity,
    string Id,
    string Message,
    int Line,
    int Column);

// The exception that stopped the program, kept apart from Stderr: the program can write any text
// there (even text shaped like an exception), and an exception message can span several lines.
// Line is the first Program.cs line in the exception's own stack trace (where it stopped), or null.
// Line is also null when the code has a #line directive, since the line could then be wrong.
// Message is the exception's own message, so a page can tell apart causes that share one type.
internal sealed record RuntimeErrorItem(
    string Type,
    int? Line,
    string Message);

internal sealed record RunResponse(
    bool Ok,
    string Stdout,
    string Stderr,
    List<DiagnosticItem> Diagnostics,
    Dictionary<string, string>? Files = null,
    RuntimeErrorItem? Exception = null);

internal sealed record RunOptions(
    Dictionary<string, string>? Files,
    string[]? CollectFiles,
    bool CompileOnly);

[JsonSourceGenerationOptions(PropertyNamingPolicy = JsonKnownNamingPolicy.CamelCase)]
[JsonSerializable(typeof(RunResponse))]
[JsonSerializable(typeof(RunOptions))]
internal sealed partial class RunnerJsonContext : JsonSerializerContext;

[SupportedOSPlatform("browser")]
public static partial class RunnerExports
{
    private const string UserFileName = "Program.cs";
    private const string GlobalUsingsFileName = "GlobalUsings.g.cs";

    private const string ImplicitUsingsSource = """
        global using System;
        global using System.Collections.Generic;
        global using System.IO;
        global using System.Linq;
        global using System.Net.Http;
        global using System.Threading;
        global using System.Threading.Tasks;
        """;

    private static readonly HashSet<string> SuppressedWarningIds = new(StringComparer.Ordinal)
    {
        "CS8019", // Unnecessary using directive
        "CS1701", // Assuming assembly reference matches identity
        "CS1702", // Assuming assembly reference matches identity
    };

    private static readonly CSharpParseOptions ParseOptions = new(LanguageVersion.Latest);

    private static readonly SyntaxTree GlobalUsingsTree = CSharpSyntaxTree.ParseText(
        ImplicitUsingsSource,
        ParseOptions,
        path: GlobalUsingsFileName,
        encoding: Encoding.UTF8);

    private static readonly CSharpCompilationOptions CompilationOptions = new(
        outputKind: OutputKind.ConsoleApplication,
        optimizationLevel: OptimizationLevel.Debug,
        nullableContextOptions: NullableContextOptions.Enable,
        concurrentBuild: false);

    private static readonly ImmutableArray<MetadataReference> References =
        Net100.References.All.ToImmutableArray<MetadataReference>();

    private static readonly EmitOptions UserEmitOptions = new(
        debugInformationFormat: DebugInformationFormat.PortablePdb);

    private static int _runCounter;

    [JSImport("reportStatus", "worker.js")]
    internal static partial void ReportStatus(string status);

    [JSExport]
    internal static async Task<string> RunAsync(string code, string stdin, string optionsJson)
    {
        var options = JsonSerializer.Deserialize(optionsJson, RunnerJsonContext.Default.RunOptions)
            ?? new RunOptions(null, null, false);
        ReportStatus("コンパイル中…");

        // Move onto the ThreadPool context on single-threaded WASM so internal Roslyn
        // Task.Run checksum tasks (DebugSourceDocument) inline cleanly without Monitor.Wait,
        // and allow the status message to flush before synchronous compilation starts.
        await Task.Run(static () => { });

        var userTree = CSharpSyntaxTree.ParseText(
            code ?? string.Empty,
            ParseOptions,
            path: UserFileName,
            encoding: Encoding.UTF8);

        var assemblyName = $"UserProgram_{Interlocked.Increment(ref _runCounter)}";

        var compilation = CSharpCompilation.Create(
            assemblyName,
            syntaxTrees: new[] { GlobalUsingsTree, userTree },
            references: References,
            options: CompilationOptions);

        using var peStream = new MemoryStream();
        using var pdbStream = new MemoryStream();

        var emitResult = compilation.Emit(
            peStream: peStream,
            pdbStream: pdbStream,
            options: UserEmitOptions);

        var diagnostics = CollectDiagnostics(emitResult.Diagnostics);

        if (!emitResult.Success || options.CompileOnly)
        {
            return Serialize(new RunResponse(
                Ok: emitResult.Success,
                Stdout: string.Empty,
                Stderr: string.Empty,
                Diagnostics: diagnostics));
        }

        ReportStatus("実行中…");

        var peBytes = peStream.ToArray();
        var pdbBytes = pdbStream.ToArray();
        var assembly = Assembly.Load(peBytes, pdbBytes);

        var entryMethod = ResolveEntryPoint(compilation, assembly);
        if (entryMethod is null)
        {
            return Serialize(new RunResponse(
                Ok: false,
                Stdout: string.Empty,
                Stderr: "エントリポイントが見つかりませんでした。",
                Diagnostics: diagnostics));
        }

        var stdoutWriter = new StringWriter();
        var stderrWriter = new StringWriter();
        using var stdinReader = new StringReader(stdin ?? string.Empty);

        var originalOut = Console.Out;
        var originalErr = Console.Error;
#pragma warning disable CA1416
        TextReader originalIn;
        try
        {
            originalIn = Console.In;
        }
        catch (PlatformNotSupportedException)
        {
            originalIn = TextReader.Null;
        }
#pragma warning restore CA1416

        var originalDirectory = Directory.GetCurrentDirectory();
        var workDirectory = Path.Combine(Path.GetTempPath(), $"cslearn-{Guid.NewGuid():N}");
        var collectedFiles = new Dictionary<string, string>(StringComparer.Ordinal);
        bool ok = true;
        // Only the first exception stopped the program; later ones come from cleanup.
        // Every exception is still written to stderr.
        RuntimeErrorItem? stoppedBy = null;
        // A #line directive changes the line numbers the stack trace reports.
        // Directives in a region that #if leaves out are plain text, so they do not count.
        bool hasLineDirective = userTree.GetRoot().DescendantTrivia().Any(
            static trivia => trivia.GetStructure() is DirectiveTriviaSyntax { IsActive: true } directive
                && directive is LineDirectiveTriviaSyntax or LineSpanDirectiveTriviaSyntax);
        void Record(Exception ex)
        {
            ok = false;
            var item = WriteException(stderrWriter, ex, assembly, pdbBytes);
            stoppedBy ??= hasLineDirective ? item with { Line = null } : item;
        }
        try
        {
            Directory.CreateDirectory(workDirectory);
            foreach (var (name, contents) in options.Files ?? [])
            {
                var filePath = ResolveWorkFile(workDirectory, name);
                Directory.CreateDirectory(Path.GetDirectoryName(filePath)!);
                File.WriteAllText(filePath, contents);
            }
            Directory.SetCurrentDirectory(workDirectory);
            Console.SetOut(stdoutWriter);
            Console.SetError(stderrWriter);
#pragma warning disable CA1416
            Console.SetIn(stdinReader);
#pragma warning restore CA1416

            var parameters = entryMethod.GetParameters();
            object?[] invokeArgs = parameters.Length == 0
                ? Array.Empty<object?>()
                : new object?[] { Array.Empty<string>() };

            // DoNotWrapExceptions: the program's own exception comes out as it is. So a
            // TargetInvocationException that reaches the catch below is one the program threw itself
            // (for example from its own MethodInfo.Invoke), with or without await, and is kept as is.
            object? result = entryMethod.Invoke(null, BindingFlags.DoNotWrapExceptions, binder: null, invokeArgs, culture: null);
            if (result is Task task)
            {
                await task;
            }
        }
        catch (Exception ex)
        {
            Record(ex);
        }
        finally
        {
            try
            {
                foreach (var name in options.CollectFiles ?? [])
                {
                    var filePath = ResolveWorkFile(workDirectory, name);
                    if (File.Exists(filePath))
                    {
                        collectedFiles[name] = File.ReadAllText(filePath);
                    }
                }
            }
            catch (Exception ex)
            {
                Record(ex);
            }
            try
            {
                Directory.SetCurrentDirectory(originalDirectory);
                if (Directory.Exists(workDirectory))
                {
                    Directory.Delete(workDirectory, recursive: true);
                }
            }
            catch (Exception ex)
            {
                Record(ex);
            }
            finally
            {
                stdoutWriter.Flush();
                stderrWriter.Flush();
                Console.SetOut(originalOut);
                Console.SetError(originalErr);
#pragma warning disable CA1416
                try
                {
                    Console.SetIn(originalIn);
                }
                catch (PlatformNotSupportedException)
                {
                    // Ignore if restoring stdin is unsupported on browser-wasm
                }
#pragma warning restore CA1416
            }
        }

        return Serialize(new RunResponse(
            Ok: ok,
            Stdout: stdoutWriter.ToString(),
            Stderr: stderrWriter.ToString(),
            Diagnostics: diagnostics,
            Files: collectedFiles,
            Exception: stoppedBy));
    }

    private static string ResolveWorkFile(string workDirectory, string name)
    {
        if (string.IsNullOrWhiteSpace(name) || Path.IsPathRooted(name)
            || name.Contains('\\') || name.Contains(':') || name.Split('/').Contains(".."))
        {
            throw new ArgumentException($"作業ファイルは相対パスで指定してください: {name}");
        }

        var filePath = Path.GetFullPath(Path.Combine(workDirectory, name));
        if (!filePath.StartsWith(workDirectory + Path.DirectorySeparatorChar, StringComparison.Ordinal))
        {
            throw new ArgumentException($"作業フォルダ外のファイルは指定できません: {name}");
        }
        return filePath;
    }

    private static List<DiagnosticItem> CollectDiagnostics(ImmutableArray<Diagnostic> rawDiagnostics)
    {
        var items = new List<DiagnosticItem>();

        foreach (var d in rawDiagnostics)
        {
            if (d.IsSuppressed)
            {
                continue;
            }

            if (d.Severity is not (DiagnosticSeverity.Error or DiagnosticSeverity.Warning))
            {
                continue;
            }

            if (d.Severity == DiagnosticSeverity.Warning && SuppressedWarningIds.Contains(d.Id))
            {
                continue;
            }

            var lineSpan = d.Location.GetLineSpan();
            if (lineSpan.IsValid && string.Equals(lineSpan.Path, GlobalUsingsFileName, StringComparison.Ordinal))
            {
                if (d.Severity != DiagnosticSeverity.Error)
                {
                    continue;
                }
            }

            int line = 1;
            int column = 1;
            if (lineSpan.IsValid && string.Equals(lineSpan.Path, UserFileName, StringComparison.Ordinal))
            {
                line = lineSpan.StartLinePosition.Line + 1;
                column = lineSpan.StartLinePosition.Character + 1;
            }

            items.Add(new DiagnosticItem(
                Severity: d.Severity == DiagnosticSeverity.Error ? "error" : "warning",
                Id: d.Id,
                Message: d.GetMessage(),
                Line: line,
                Column: column));
        }

        return items;
    }

    private static MethodInfo? ResolveEntryPoint(CSharpCompilation compilation, Assembly assembly)
    {
        // Use Roslyn's GetEntryPoint so async Main / top-level await resolve to the
        // Task-returning method directly rather than the synthesized blocking <Main> wrapper.
        var entrySymbol = compilation.GetEntryPoint(CancellationToken.None);
        if (entrySymbol is not null)
        {
            var typeName = GetMetadataTypeName(entrySymbol.ContainingType);
            var declaringType = assembly.GetType(typeName);
            if (declaringType is not null)
            {
                const BindingFlags flags = BindingFlags.Public | BindingFlags.NonPublic | BindingFlags.Static;
                foreach (var method in declaringType.GetMethods(flags))
                {
                    if (method.Name == entrySymbol.MetadataName &&
                        method.GetParameters().Length == entrySymbol.Parameters.Length)
                    {
                        return method;
                    }
                }
            }
        }

        return assembly.EntryPoint;
    }

    private static string GetMetadataTypeName(INamedTypeSymbol type)
    {
        if (type.ContainingType is not null)
        {
            return $"{GetMetadataTypeName(type.ContainingType)}+{type.MetadataName}";
        }

        if (type.ContainingNamespace is { IsGlobalNamespace: false } ns)
        {
            return $"{ns.ToDisplayString()}.{type.MetadataName}";
        }

        return type.MetadataName;
    }

    private static RuntimeErrorItem WriteException(
        StringWriter writer,
        Exception ex,
        Assembly userAssembly,
        byte[] pdbBytes)
    {
        var sb = writer.GetStringBuilder();
        if (sb.Length > 0 && sb[^1] != '\n')
        {
            writer.WriteLine();
        }

        var typeName = ex.GetType().FullName ?? ex.GetType().Name;
        // Read Message once: a user's exception can compute it differently each time, or throw.
        // stderr and the returned item then always tell the same message.
        string message;
        try
        {
            message = ex.Message ?? "";
        }
        catch
        {
            message = "";
        }
        writer.Write(typeName);
        if (message.Length > 0)
        {
            writer.Write(": ");
            writer.Write(message);
        }

        var frames = ExtractUserStackFrames(ex, userAssembly, pdbBytes);
        foreach (var (frameText, _) in frames)
        {
            writer.WriteLine();
            writer.Write("  ");
            writer.Write(frameText);
        }

        return new RuntimeErrorItem(typeName, frames.Count > 0 ? frames[0].Line : null, message);
    }

    private static List<(string Text, int Line)> ExtractUserStackFrames(
        Exception ex,
        Assembly userAssembly,
        byte[] pdbBytes)
    {
        var result = new List<(string Text, int Line)>();
        var trace = new StackTrace(ex, fNeedFileInfo: true);
        var frames = trace.GetFrames();
        if (frames is null || frames.Length == 0)
        {
            return result;
        }

        MetadataReaderProvider? pdbProvider = null;
        MetadataReader? pdbReader = null;
        try
        {
            if (pdbBytes.Length > 0)
            {
                pdbProvider = MetadataReaderProvider.FromPortablePdbImage(ImmutableArray.Create(pdbBytes));
                pdbReader = pdbProvider.GetMetadataReader();
            }

            foreach (var frame in frames)
            {
                var method = frame.GetMethod();
                if (method is null || method.Module.Assembly != userAssembly)
                {
                    continue;
                }

                int lineNumber = 0;
                var fileName = frame.GetFileName();
                if (string.Equals(fileName, UserFileName, StringComparison.Ordinal))
                {
                    lineNumber = frame.GetFileLineNumber();
                }

                if (lineNumber <= 0 && pdbReader is not null)
                {
                    lineNumber = ResolveLineFromPortablePdb(pdbReader, method.MetadataToken, frame.GetILOffset());
                }

                if (lineNumber <= 0)
                {
                    continue;
                }

                var methodName = method.Name;
                var declaringName = method.DeclaringType?.Name;

                bool isCompilerGenerated =
                    string.IsNullOrEmpty(methodName) ||
                    methodName.Contains('<') ||
                    (methodName == "MoveNext" && declaringName is not null && declaringName.Contains('<'));

                if (isCompilerGenerated)
                {
                    result.Add(($"at {UserFileName}:line {lineNumber}", lineNumber));
                }
                else
                {
                    result.Add(($"at {methodName}() in {UserFileName}:line {lineNumber}", lineNumber));
                }
            }
        }
        finally
        {
            pdbProvider?.Dispose();
        }

        return result;
    }

    private static int ResolveLineFromPortablePdb(MetadataReader reader, int metadataToken, int ilOffset)
    {
        if (ilOffset < 0 || metadataToken == 0)
        {
            return 0;
        }

        try
        {
            var handle = MetadataTokens.EntityHandle(metadataToken);
            if (handle.Kind != HandleKind.MethodDefinition)
            {
                return 0;
            }

            var debugHandle = ((MethodDefinitionHandle)handle).ToDebugInformationHandle();
            var debugInfo = reader.GetMethodDebugInformation(debugHandle);

            int matchedLine = 0;
            foreach (var sp in debugInfo.GetSequencePoints())
            {
                if (sp.IsHidden)
                {
                    continue;
                }

                if (sp.Offset > ilOffset)
                {
                    break;
                }

                if (!sp.Document.IsNil)
                {
                    var doc = reader.GetDocument(sp.Document);
                    var docName = reader.GetString(doc.Name);
                    if (!string.Equals(docName, UserFileName, StringComparison.Ordinal))
                    {
                        continue;
                    }
                }

                matchedLine = sp.StartLine;
            }

            return matchedLine;
        }
        catch
        {
            return 0;
        }
    }

    private static string Serialize(RunResponse response) =>
        JsonSerializer.Serialize(response, RunnerJsonContext.Default.RunResponse);
}
