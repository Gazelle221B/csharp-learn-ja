const int PageSize = 16;   // この模型では 1 ページを 16 番地分にする
int[] addresses = [5, 16, 37, 63];
foreach (int address in addresses)
{
    int page = address / PageSize;
    int offset = address % PageSize;
    Console.WriteLine(
        $"番地 {address,2} = {ToBits(address)} → ページ {page} の {offset} 番目");
}

// 6 ビットで書き、ページ番号と位置の間を区切る
string ToBits(int value)
{
    string digits = "";
    for (int i = 0; i < 6; i++)
    {
        if (i == 4) digits = " " + digits;
        digits = (value % 2) + digits;
        value /= 2;
    }
    return digits;
}
