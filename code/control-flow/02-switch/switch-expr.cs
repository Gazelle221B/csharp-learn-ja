// switch 式は「値を返す」。各腕(arm)は 条件 => 値 の形で、, で区切る。
int day = 3;

string name = day switch
{
    1 => "月曜日",
    2 => "火曜日",
    3 => "水曜日",
    4 => "木曜日",
    5 => "金曜日",
    6 => "土曜日",
    7 => "日曜日",
    _ => "不明",          // _ は「それ以外すべて」を表す
};
Console.WriteLine($"{day} は {name}");

// 複数の値をまとめるときは or を使う。
string kind = day switch
{
    1 or 2 or 3 or 4 or 5 => "平日",
    6 or 7 => "休日",
    _ => "不明",
};
Console.WriteLine($"{name} は{kind}");

// 比較演算子もそのまま書ける(関係パターン)。範囲で分けたいときに便利。
int score = 85;
char grade = score switch
{
    >= 90 => 'A',
    >= 80 => 'B',
    >= 70 => 'C',
    _ => 'D',
};
Console.WriteLine($"{score} 点の評価は {grade}");
