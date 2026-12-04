using System.Runtime.InteropServices;

byte[][] buffers = [[1, 2], [1, 2, 3, 4], [1, 2, 3]];
int required = Marshal.SizeOf<int>();
foreach (byte[] buffer in buffers)
{
    // TODO: required と長さを比べ、足りれば「準備完了」、足りなければ「不足」と表示します。
}
