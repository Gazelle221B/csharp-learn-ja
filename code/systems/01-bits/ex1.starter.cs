string[] inputs = ["0111", "1000", "1111", "11001000"];
foreach (string bits in inputs)
{
    int unsignedValue = 0;
    // TODO: 左の桁から順に読み、値を 2 倍して今の桁(0 か 1)を足す
    int signedValue = unsignedValue;
    // TODO: 左端の桁が 1 なら、2 をビット数だけ掛けた数を引く
    Console.WriteLine(
        $"{bits}: 符号なし {unsignedValue} / 符号あり {signedValue}");
}
