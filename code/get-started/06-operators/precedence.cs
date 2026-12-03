// 掛け算・割り算は足し算・引き算より先に計算される
Console.WriteLine(2 + 3 * 4);
Console.WriteLine((2 + 3) * 4);   // かっこで順序を変える

// 比較は算術のあと、&& は || より先
bool r = 1 + 1 == 2 || 1 > 2 && false;
Console.WriteLine(r);
bool r2 = (1 + 1 == 2 || 1 > 2) && false;
Console.WriteLine(r2);

// 迷うときはかっこを付けて、読む人に意図を伝える
int price = 1000;
int discount = 100;
Console.WriteLine(price - discount * 2);
Console.WriteLine((price - discount) * 2);
