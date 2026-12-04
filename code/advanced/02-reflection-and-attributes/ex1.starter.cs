var box = new ReturnBox { Count = 3, Place = "入口" };
var properties = typeof(ReturnBox).GetProperties();
foreach (var property in properties.OrderBy(p => p.Name, StringComparer.Ordinal))
{
    // TODO: 名前と値を = でつないで表示します。
}

class ReturnBox
{
    public int Count { get; set; }
    public string Place { get; set; } = "";
}
