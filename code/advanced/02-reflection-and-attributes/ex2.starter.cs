using System.Reflection;

foreach (var property in typeof(Shelf).GetProperties()
    .OrderBy(p => p.Name, StringComparer.Ordinal))
{
    var caption = property.GetCustomAttribute<CaptionAttribute>();
    Console.WriteLine(caption?.Text ?? property.Name);
}

class Shelf
{
    // TODO: 目印を付けて「棚の名前」と表示させます。
    public string Name { get; set; } = "窓側";

    public int Number { get; set; } = 2;
}

[AttributeUsage(AttributeTargets.Property)]
class CaptionAttribute : Attribute
{
    public string Text { get; }

    public CaptionAttribute(string text)
    {
        Text = text;
    }
}
