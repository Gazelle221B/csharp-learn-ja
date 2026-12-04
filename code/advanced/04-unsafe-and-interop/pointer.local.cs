#:property AllowUnsafeBlocks=true

unsafe
{
    int count = 12;
    int* address = &count;
    *address = 18;
    Console.WriteLine(count);
}
