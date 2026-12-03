int age = 20;

// 比較演算子は bool(true / false)を返す
Console.WriteLine(age == 20);
Console.WriteLine(age != 20);
Console.WriteLine(age >= 18);
Console.WriteLine(age < 18);

// 論理演算子: && (かつ)、|| (または)、! (でない)
bool hasTicket = true;
Console.WriteLine(age >= 18 && hasTicket);
Console.WriteLine(age < 18 || hasTicket);
Console.WriteLine(!hasTicket);

// 文字列の == は中身を比べる
string a = "abc";
string b = "ab" + "c";
Console.WriteLine(a == b);
