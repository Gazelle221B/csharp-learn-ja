using System.Runtime.InteropServices;

byte[] buffer = [1, 2, 3];
int required = Marshal.SizeOf<int>();
if (buffer.Length < required)
{
    Console.WriteLine($"不足: {required - buffer.Length} バイト");
}
else
{
    Console.WriteLine("受け渡す長さが足りています");
}
