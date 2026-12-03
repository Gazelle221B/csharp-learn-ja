Console.WriteLine("level".IsPalindrome);
Console.WriteLine("hello".IsPalindrome);
Console.WriteLine("".IsPalindrome);

static class StringExtensions
{
    extension(string s)
    {
        public bool IsPalindrome => s.SequenceEqual(s.Reverse());
    }
}
