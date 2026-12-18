using System.Security.Cryptography;
using System.Text;

// 署名: 秘密鍵で印を付け、公開鍵で「組になる秘密鍵で署名され、書き換えられていない」ことを確かめます。
using ECDsa signer = ECDsa.Create(ECCurve.NamedCurves.nistP256);
byte[] memo = Encoding.UTF8.GetBytes("1000 円を Ada に払う");
byte[] signature = signer.SignData(memo, HashAlgorithmName.SHA256);
Console.WriteLine("署名のバイト数: " + signature.Length);

// 確かめる人は、公開鍵だけを受け取る
using ECDsa checker = ECDsa.Create();
checker.ImportSubjectPublicKeyInfo(signer.ExportSubjectPublicKeyInfo(), out int read);
Console.WriteLine("そのままの文: " + checker.VerifyData(memo, signature, HashAlgorithmName.SHA256));

byte[] changed = Encoding.UTF8.GetBytes("9000 円を Ada に払う");
Console.WriteLine("1 文字変えた文: " + checker.VerifyData(changed, signature, HashAlgorithmName.SHA256));

// 別の人の鍵の組では、同じ署名が通らない
using ECDsa stranger = ECDsa.Create(ECCurve.NamedCurves.nistP256);
Console.WriteLine("別の人の公開鍵: " + stranger.VerifyData(memo, signature, HashAlgorithmName.SHA256));
