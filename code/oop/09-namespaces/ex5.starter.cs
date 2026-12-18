using System;

namespace PhotoShop
{
    class Program
    {
        static int Fee(int sheets)
        {
            // TODO 2: 1 枚 30 円(10 枚以上なら 1 枚 25 円)に、
            //         封筒代の 20 円を足して返す
            return 0;
        }

        static void Main(string[] args)
        {
            int[] counts = [4, 9, 10, 12];
            foreach (int count in counts)
            {
                // TODO 1: Fee を呼び、戻った値を total に入れる
                int total = count;
                Console.WriteLine($"{count} 枚: {total} 円");
            }
        }
    }
}
