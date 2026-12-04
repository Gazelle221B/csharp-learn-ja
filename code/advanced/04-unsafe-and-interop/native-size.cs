using System.Runtime.InteropServices;

Console.WriteLine($"short: {Marshal.SizeOf<short>()}");
Console.WriteLine($"int: {Marshal.SizeOf<int>()}");
Console.WriteLine($"long: {Marshal.SizeOf<long>()}");
