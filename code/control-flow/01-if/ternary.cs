// 条件演算子 ? : は「値を選ぶ」ための式。if 文と違い、結果を変数に入れられる。
int score = 72;
string result = score >= 60 ? "合格" : "不合格";
Console.WriteLine($"{score} 点は{result}です。");

// 文字列補間の中でも使える。かっこで囲むと、: が書式指定と混ざらない。
int count = 1;
Console.WriteLine($"りんごが {count} 個{(count == 1 ? "あります" : "以上あります")}。");

// 入れ子にもできるが、読みにくくなるので 2 段までにとどめる。
int n = 0;
string sign = n > 0 ? "正" : n < 0 ? "負" : "ゼロ";
Console.WriteLine($"{n} は{sign}です。");
