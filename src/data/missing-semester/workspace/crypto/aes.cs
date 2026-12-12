using System.Security.Cryptography;
using System.Text;

// 同じ鍵で閉じて(暗号化)、同じ鍵で開けます(復号)。AES-GCM という使い方です。
byte[] key = RandomNumberGenerator.GetBytes(32);   // 256 ビットの鍵(毎回ちがう)
byte[] nonce = RandomNumberGenerator.GetBytes(12); // 閉じるたびに変える数(使い回さない)
byte[] plain = Encoding.UTF8.GetBytes("明日 10 時に駅で");
byte[] secret = new byte[plain.Length];
byte[] tag = new byte[16];                          // 書き換えを見つけるための印

using (AesGcm aes = new AesGcm(key, 16))
{
    aes.Encrypt(nonce, plain, secret, tag);
}
Console.WriteLine("元の文のバイト数: " + plain.Length);
Console.WriteLine("暗号文: " + Convert.ToHexStringLower(secret));
Console.WriteLine("正しい鍵で開ける: " + Open(key));
Console.WriteLine("違う鍵で開ける: " + Open(RandomNumberGenerator.GetBytes(32)));

string Open(byte[] tryKey)
{
    byte[] back = new byte[secret.Length];
    try
    {
        using AesGcm aes = new AesGcm(tryKey, 16);
        aes.Decrypt(nonce, secret, tag, back);
        return Encoding.UTF8.GetString(back);
    }
    catch (AuthenticationTagMismatchException)
    {
        return "失敗(AuthenticationTagMismatchException)";
    }
}
