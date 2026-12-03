// when で、パターンに加えて追加の条件を書ける。
int n = -4;

string describe = n switch
{
    0 => "ゼロ",
    int x when x < 0 => $"負の数({x})",
    int x when x % 2 == 0 => $"正の偶数({x})",
    _ => $"正の奇数({n})",
};
Console.WriteLine(describe);

// 腕は上から順に調べられ、最初に一致したものが選ばれる。
// 0 は偶数でもあるが、先に書いた「0 => ...」が選ばれる。
n = 0;
describe = n switch
{
    0 => "ゼロ",
    int x when x % 2 == 0 => $"偶数({x})",
    _ => "奇数",
};
Console.WriteLine(describe);

// 「>= 60」のような範囲と when は組み合わせられる。
int score = 55;
bool retake = true;
string decision = score switch
{
    >= 60 => "合格",
    int s when s >= 50 && retake => "再試験",
    _ => "不合格",
};
Console.WriteLine($"{score} 点: {decision}");
