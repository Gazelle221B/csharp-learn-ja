using System.Security.Cryptography;

// パスワード係(パスワードマネージャー)のように、当てにくい文字列を作ります。
// Random ではなく RandomNumberGenerator を使います(先を読まれない乱数)。
string letters = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
string password = RandomNumberGenerator.GetString(letters, 16);
Console.WriteLine("作ったパスワード: " + password);
Console.WriteLine("文字数: " + password.Length);
Console.WriteLine($"当てにくさ: {16 * Math.Log2(letters.Length):F1} ビット");
