// 確かめる側(書き換えない)。1 文字、2 文字、端だけ同じ文字列でも確かめる
Console.WriteLine("level".IsPalindrome);
Console.WriteLine("hello".IsPalindrome);
Console.WriteLine("".IsPalindrome);
Console.WriteLine("a".IsPalindrome);
Console.WriteLine("ab".IsPalindrome);
Console.WriteLine("abca".IsPalindrome);
Console.WriteLine("abba".IsPalindrome);

static class StringExtensions
{
    extension(string s)
    {
        public bool IsPalindrome
        {
            get
            {
                for (int i = 0; i < s.Length / 2; i++)
                {
                    if (s[i] != s[s.Length - 1 - i]) return false;
                }
                return true;
            }
        }
    }
}
