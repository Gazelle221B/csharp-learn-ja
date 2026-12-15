// 4 ビットの 16 通りの並びを、2 通りに読む
for (int pattern = 0; pattern < 16; pattern++)
{
    string digits = Convert.ToString(pattern, 2).PadLeft(4, '0');
    // 左端の桁が 1 なら、16 を引いた負の数として読む
    int signed = digits[0] == '1' ? pattern - 16 : pattern;
    Console.WriteLine($"{digits}  なし {pattern,2}  あり {signed,2}");
}
