// 夏男には注文がない。番号 4 の注文には、顧客がいない
Customer[] customers = [new(1, "春子"), new(2, "夏男"), new(3, "秋代")];
Order[] orders = [new(3, "本"), new(1, "傘"), new(3, "ペン"), new(4, "皿")];

// TODO: customers に Join で orders を結び付け、「春子: 傘」の形の文字列にする。
//       並びは顧客の順。同じ顧客の中では注文の順
IEnumerable<string> lines = [];

// 確かめる側(書き換えない)
foreach (string line in lines)
{
    Console.WriteLine(line);
}
Console.WriteLine($"{lines.Count()} 件");

record Customer(int Id, string Name);
record Order(int CustomerId, string Item);
