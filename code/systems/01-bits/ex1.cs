string[] inputs = ["0111", "1000", "1111", "11001000"];
foreach (string bits in inputs)
{
    int unsignedValue = 0;
    foreach (char c in bits)
    {
        unsignedValue = unsignedValue * 2 + (c == '1' ? 1 : 0);
    }

    int signedValue = unsignedValue;
    if (bits[0] == '1')
    {
        int patterns = 1;
        for (int i = 0; i < bits.Length; i++) patterns *= 2;
        signedValue = unsignedValue - patterns;
    }
    Console.WriteLine(
        $"{bits}: 符号なし {unsignedValue} / 符号あり {signedValue}");
}
