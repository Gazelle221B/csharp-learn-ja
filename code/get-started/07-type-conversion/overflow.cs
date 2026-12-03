// int の範囲を超えると、エラーにならず値が一周する(桁あふれ)
int max = int.MaxValue;
Console.WriteLine(max);
int wrapped = max + 1;
Console.WriteLine(wrapped);

// checked を付けると、桁あふれを例外として検出できる
try
{
    int safe = checked(max + 1);
    Console.WriteLine(safe);
}
catch (OverflowException)
{
    Console.WriteLine("桁あふれを検出しました");
}

// キャストでも同じ: 大きな値を小さい型に入れると欠ける
long big = 300;
byte small = (byte)big;
Console.WriteLine(small);
