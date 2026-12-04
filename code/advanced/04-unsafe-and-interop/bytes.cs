int count = 513;
byte[] bytes = BitConverter.GetBytes(count);
Console.WriteLine($"保存する長さ: {bytes.Length}");
Console.WriteLine($"取り出した数: {BitConverter.ToInt32(bytes)}");
