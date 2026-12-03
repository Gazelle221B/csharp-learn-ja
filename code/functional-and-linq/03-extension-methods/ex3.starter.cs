Console.WriteLine("level".IsPalindrome);
Console.WriteLine("hello".IsPalindrome);
Console.WriteLine("".IsPalindrome);

static class StringExtensions
{
    extension(string s)
    {
        // TODO: 前から読んでも後ろから読んでも同じなら true を返す
        public bool IsPalindrome => false;
    }
}
