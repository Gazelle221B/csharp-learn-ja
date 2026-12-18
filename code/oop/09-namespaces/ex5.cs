using System;

namespace PhotoShop
{
    class Program
    {
        static int Fee(int sheets)
        {
            int price = sheets >= 10 ? 25 : 30;
            return sheets * price + 20;
        }

        static void Main(string[] args)
        {
            int[] counts = [4, 9, 10, 12];
            foreach (int count in counts)
            {
                int total = Fee(count);
                Console.WriteLine($"{count} 枚: {total} 円");
            }
        }
    }
}
