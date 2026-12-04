using System.Runtime.InteropServices;

byte[][] buffers = [[1, 2], [1, 2, 3, 4], [1, 2, 3]];
int required = Marshal.SizeOf<int>();
foreach (byte[] buffer in buffers)
{
    if (buffer.Length >= required)
    {
        Console.WriteLine("準備完了");
    }
    else
    {
        Console.WriteLine("不足");
    }
}
