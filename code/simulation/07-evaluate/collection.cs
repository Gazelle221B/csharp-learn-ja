Show(12, 0);
Show(8, 4);

void Show(int bright, int dim)
{
    int total = bright + dim;
    int seconds = total * 30;
    Console.WriteLine($"計 {total} 枚のうち別室 {dim} 枚、確認 {seconds} 秒");
}
