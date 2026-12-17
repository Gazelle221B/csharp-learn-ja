// 位置 3 個、回転 4 個、大きさ 3 個の小数で、形一つ分です。
const int byteSize = 10 * sizeof(float);

// 形の個数、ファイルの長さ、次に読む位置の順です。
Check(3, 124, 4);
Check(3, 120, 4);
Check(3, 125, 4);
Check(2, 124, 4);
// 個数の前に別の整数も読んでいて、次に読む位置が 8 のとき
Check(2, 88, 8);
Check(0, 4, 4);
Check(-1, 4, 4);
Check(536870912, 4, 4);

static void Check(int count, long length, long position)
{
    string result = "読む";
    try
    {
        RequireRecords(count, byteSize, length, position);
    }
    catch (InvalidDataException)
    {
        result = "断る";
    }
    Console.WriteLine(FormattableString.Invariant(
        $"{count} 個、残り {length - position}: {result}"));
}

static void RequireRecords(
    int count, int bytesPerRecord, long length, long position)
{
    // 大きい個数でも桁があふれないように、long に直してから掛ける
    bool invalid = count < 0
        || (long)count * bytesPerRecord != length - position;

    if (invalid) throw new InvalidDataException("個数と長さが合いません。");
}
