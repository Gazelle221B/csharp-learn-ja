int orders = 0;
foreach (int count in new[] { 0, 2, 4, 3 })
{
    bool valid = count >= 1 && count <= 3;
    if (valid) orders++;
    int status = valid ? 201 : 400;
    Console.WriteLine($"{status} {orders}件");
}
