using System.Reflection;

foreach (var property in typeof(LoanCard).GetProperties())
{
    var caption = property.GetCustomAttribute<CaptionAttribute>();
    Console.WriteLine(caption?.Text ?? property.Name);
}

class LoanCard
{
    [Caption("本の名前")]
    public string Title { get; set; } = "星の図鑑";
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
