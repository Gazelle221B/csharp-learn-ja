int count = 4;
int total = Fee(count);
Console.WriteLine($"{total} 円");

int Fee(int sheets)
{
    int paper = sheets * 30;
    return paper + 20;
}
