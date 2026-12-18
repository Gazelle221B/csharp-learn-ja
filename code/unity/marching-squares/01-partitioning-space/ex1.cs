// 塗られた隅を、左下 a・右下 b・左上 c・右上 d の順に 1 で書く
string[] cells =
[
    "0000", "1000", "0100", "0010", "0001", "1100", "1010", "1001",
    "0110", "0101", "0011", "1110", "1101", "1011", "0111", "1111",
];

foreach (string corners in cells)
{
    int cellType = GetCellType(corners[0] == '1', corners[1] == '1',
        corners[2] == '1', corners[3] == '1');
    Console.WriteLine($"{corners} は {cellType} 番");
}

static int GetCellType(bool a, bool b, bool c, bool d)
{
    int cellType = 0;
    if (a) cellType |= 1;
    if (b) cellType |= 2;
    if (c) cellType |= 4;
    if (d) cellType |= 8;
    return cellType;
}
