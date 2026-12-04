#:property AllowUnsafeBlocks=true

using System.Runtime.CompilerServices;
using System.Runtime.InteropServices;

int generated;
int traditional;
if (OperatingSystem.IsWindows())
{
    generated = Native.WindowsAbs(-17);
    traditional = Native.WindowsAbsOld(-17);
}
else if (OperatingSystem.IsMacOS())
{
    generated = Native.MacAbs(-17);
    traditional = Native.MacAbsOld(-17);
}
else if (OperatingSystem.IsLinux())
{
    generated = Native.LinuxAbs(-17);
    traditional = Native.LinuxAbsOld(-17);
}
else
{
    throw new PlatformNotSupportedException("Windows、macOS、Linux で実行してください。");
}
Console.WriteLine($"LibraryImport: {generated}");
Console.WriteLine($"DllImport: {traditional}");

static partial class Native
{
    [LibraryImport("msvcrt", EntryPoint = "abs")]
    [UnmanagedCallConv(CallConvs = new[] { typeof(CallConvCdecl) })]
    public static partial int WindowsAbs(int value);

    [DllImport("msvcrt", EntryPoint = "abs", CallingConvention = CallingConvention.Cdecl)]
    public static extern int WindowsAbsOld(int value);

    [LibraryImport("libSystem.B.dylib", EntryPoint = "abs")]
    public static partial int MacAbs(int value);

    [DllImport("libSystem.B.dylib", EntryPoint = "abs", CallingConvention = CallingConvention.Cdecl)]
    public static extern int MacAbsOld(int value);

    [LibraryImport("libc", EntryPoint = "abs")]
    public static partial int LinuxAbs(int value);

    [DllImport("libc", EntryPoint = "abs", CallingConvention = CallingConvention.Cdecl)]
    public static extern int LinuxAbsOld(int value);
}
