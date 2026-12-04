// + で文字列をつなげる。数値と足すと、数値が文字列になる
string family = "山田";
string given = "花子";
string full = family + " " + given;
Console.WriteLine(full);

int age = 30;
Console.WriteLine(full + "さん(" + age + "歳)");

// 文字列の "1" に数値の 2 をつなぐと、文字列の "12" になる
Console.WriteLine("1" + 2);
