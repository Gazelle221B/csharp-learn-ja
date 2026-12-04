Console.WriteLine("level".IsPalindrome);
Console.WriteLine("hello".IsPalindrome);
Console.WriteLine("".IsPalindrome);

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
