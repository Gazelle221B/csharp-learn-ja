using System.Security.Cryptography;
using System.Text;

// 渡された言葉それぞれの SHA-256 を、16 進数の 64 文字で出します。
foreach (string text in args)
{
    byte[] bytes = Encoding.UTF8.GetBytes(text); // 文字をバイトの並びに直す
    byte[] hash = SHA256.HashData(bytes);         // いつも 32 バイト(256 ビット)
    Console.WriteLine(Convert.ToHexStringLower(hash) + "  " + text);
}
