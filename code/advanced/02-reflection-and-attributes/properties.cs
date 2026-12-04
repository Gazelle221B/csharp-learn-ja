var properties = typeof(LoanCard).GetProperties();
foreach (var property in properties.OrderBy(p => p.Name, StringComparer.Ordinal))
{
    Console.WriteLine(property.Name);
}

class LoanCard
{
    public string Title { get; set; } = "星の図鑑";
    public int Days { get; set; } = 7;
}
