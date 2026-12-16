// 3 行 × 5 列の盤面です。
int rows = 3;
int columns = 5;

foreach (int index in new[] { 7, 8, 0, 11 })
{
    // TODO: 番号から、行と列を求める
    int row = 0;
    int column = 0;

    // TODO: 斜めの隣の行のずれを、偶数列と奇数列で分ける
    int offset = 0;

    string line = $"番号 {index}:";
    line += Neighbor(row - 1, column);
    line += Neighbor(row + 1, column);
    line += Neighbor(row, column - 1);
    line += Neighbor(row, column + 1);
    line += Neighbor(row + offset, column - 1);
    line += Neighbor(row + offset, column + 1);
    Console.WriteLine(line);
}

// 盤面の中なら番号を返し、外なら空の文字列を返す
string Neighbor(int row, int column)
{
    bool inside = row >= 0 && row < rows && column >= 0 && column < columns;
    return inside ? $" {row * columns + column}" : "";
}
