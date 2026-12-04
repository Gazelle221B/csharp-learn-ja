using System.Reflection;

var card = new LoanCard { Title = "星の図鑑", Days = 7 };
var properties = typeof(LoanCard).GetProperties();
foreach (var property in properties.OrderBy(p => p.Name, StringComparer.Ordinal))
{
    var caption = property.GetCustomAttribute<CaptionAttribute>();
    string label = caption?.Text ?? property.Name;
    Console.WriteLine($"{label}={property.GetValue(card)}");
}

class LoanCard
{
    [Caption("貸出日数")]
    public int Days { get; set; }

    [Caption("本の名前")]
    public string Title { get; set; } = "";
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
