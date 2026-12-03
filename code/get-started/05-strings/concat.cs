// + で文字列をつなげる。数値と足すと、数値が文字列になる
string family = "山田";
string given = "花子";
string full = family + " " + given;
Console.WriteLine(full);

int age = 30;
Console.WriteLine(full + "さん(" + age + "歳)");

// 数値どうしの + は足し算、文字列が混ざると連結
Console.WriteLine(1 + 2);
Console.WriteLine("1" + 2);
Console.WriteLine(1 + 2 + "3");
