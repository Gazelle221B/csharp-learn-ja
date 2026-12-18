// 確かめる側(書き換えない)。カッコを付けずに、プロパティとして読む
Console.WriteLine("090-1234-5678".Masked);
Console.WriteLine("ABCD1234".Masked);
Console.WriteLine("12345".Masked);
Console.WriteLine("1234".Masked);
Console.WriteLine("12".Masked);

static class StringExtensions
{
    extension(string s)
    {
        // 後ろの 4 文字だけを見せ、それより前の文字を * に替える。4 文字以下なら、そのまま返す
        // TODO: get の中で、隠す文字の数だけ * をつなげ、後ろの 4 文字を足して返す
        public string Masked => s;
    }
}
