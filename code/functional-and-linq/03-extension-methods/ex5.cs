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
        public string Masked
        {
            get
            {
                if (s.Length <= 4) return s;
                string stars = "";
                for (int i = 0; i < s.Length - 4; i++)
                {
                    stars += "*";
                }
                return stars + s.Substring(s.Length - 4);
            }
        }
    }
}
