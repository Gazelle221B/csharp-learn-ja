Employee[] staff = [new(101, "山田"), new(102, "田村"), new(103, "中島")];

// ToDictionary: キーと値の取り出し方を渡して、辞書を作る
var byId = staff.ToDictionary(e => e.Id);
Console.WriteLine(byId[102].Name);

var nameById = staff.ToDictionary(e => e.Id, e => e.Name);
Console.WriteLine(nameById[103]);

// キーが重複していると例外になる
Employee[] dup = [new(1, "A"), new(1, "B")];
try
{
    dup.ToDictionary(e => e.Id);
}
catch (ArgumentException)
{
    Console.WriteLine("キーが重複している");
}

// 重複しうるときは、GroupBy してから辞書にする
var grouped = dup.GroupBy(e => e.Id).ToDictionary(g => g.Key, g => g.Select(e => e.Name).ToList());
Console.WriteLine(string.Join(",", grouped[1]));

record Employee(int Id, string Name);
