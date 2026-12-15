using System;

namespace PhotoShop
{
    class Program
    {
        static int Fee(int sheets)
        {
            int paper = sheets * 30;
            return paper + 20;
        }

        static void Main(string[] args)
        {
            int count = 4;
            int total = Fee(count);
            Console.WriteLine($"{total} 円");
        }
    }
}
