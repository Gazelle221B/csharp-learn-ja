// 1 から数を数え、3 の倍数で fizz、5 の倍数で buzz、両方で fizzbuzz と出したい。
// でも、3 か所まちがっています。
for (int i = 0; i <= 10; i++)
{
    if (i % 3 == 0 && i % 5 == 0)
        Console.WriteLine("fizzbuzz");
    else if (i % 3 == 0)
        Console.WriteLine("fizz");
    else if (i % 3 == 0)
        Console.WriteLine("buzz");
    else
        Console.WriteLine(i);
}
