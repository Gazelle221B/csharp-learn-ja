using Microsoft.CodeAnalysis;

[Generator]
public sealed class BadgeGenerator : IIncrementalGenerator
{
    public void Initialize(IncrementalGeneratorInitializationContext context)
    {
        context.RegisterPostInitializationOutput(output =>
            output.AddSource("WorkshopBadge.g.cs", """
                internal static class WorkshopBadge
                {
                    public const string Text = "工作室の受付";
                }
                """));
    }
}
