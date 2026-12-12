using System.Security.Cryptography;
using System.Text;

// 鍵の組を作ります。公開鍵は人に渡してよく、秘密鍵は自分だけが持ちます。
using RSA owner = RSA.Create(2048);
byte[] publicKey = owner.ExportSubjectPublicKeyInfo();
Console.WriteLine("公開鍵のバイト数: " + publicKey.Length);

// 送る人: 受け取った公開鍵だけで、箱を閉じる(暗号化)
using RSA sender = RSA.Create();
sender.ImportSubjectPublicKeyInfo(publicKey, out int read);
byte[] message = Encoding.UTF8.GetBytes("合言葉は みかん");
byte[] secret = sender.Encrypt(message, RSAEncryptionPadding.OaepSHA256);
Console.WriteLine("暗号文のバイト数: " + secret.Length);

// 公開鍵しか持たない送る人には、開けられない
try
{
    sender.Decrypt(secret, RSAEncryptionPadding.OaepSHA256);
    Console.WriteLine("公開鍵で開ける: 開けた");
}
catch (CryptographicException)
{
    Console.WriteLine("公開鍵で開ける: 失敗");
}

// 秘密鍵を持つ人だけが開けられる
byte[] opened = owner.Decrypt(secret, RSAEncryptionPadding.OaepSHA256);
Console.WriteLine("秘密鍵で開ける: " + Encoding.UTF8.GetString(opened));
