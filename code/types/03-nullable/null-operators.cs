// ?. ?? ??= で null を安全に扱う。
string? name = null;

// ?. : null なら以降を評価せず、結果は null
Console.WriteLine($"長さ(null): [{name?.Length}]");
name = "Taro";
Console.WriteLine($"長さ: [{name?.Length}]");

// ?? : null のときの代わりの値
string? nickname = null;
Console.WriteLine($"呼び名: {nickname ?? "(なし)"}");

// ??= : null のときだけ代入
nickname ??= "タロー";
nickname ??= "ジロー";   // すでに値があるので代入されない
Console.WriteLine($"呼び名: {nickname}");

// ?. と ?? の組み合わせ(連鎖)
var person = new Person(null);
Console.WriteLine($"住所の都市: {person.Address?.City ?? "不明"}");
var person2 = new Person(new Address("Osaka"));
Console.WriteLine($"住所の都市: {person2.Address?.City ?? "不明"}");

// ?[] : 配列やリストが null かもしれないとき
int[]? numbers = null;
Console.WriteLine($"先頭: [{numbers?[0]}]");

class Address(string city)
{
    public string City { get; } = city;
}

class Person(Address? address)
{
    public Address? Address { get; } = address;
}
