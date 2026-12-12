using System.Security.Cryptography;

// パスワードから鍵を作ります(鍵導出)。わざと 60 万回計算を重ねて遅くします。
// 塩(salt)は、本当は利用者ごとに乱数で作ります。ここでは結果を見比べるため固定しています。
byte[] salt = Convert.FromHexString("8f2c1a7e5b3d9c0f4e6a1b2c3d4e5f60");
const int Rounds = 600_000;

byte[] Derive(string password, byte[] withSalt) =>
    Rfc2898DeriveBytes.Pbkdf2(password, withSalt, Rounds, HashAlgorithmName.SHA256, 32);

// 登録のとき: パスワードそのものではなく、塩と、作った鍵だけを保存する
byte[] stored = Derive("orange boat pencil cloud", salt);
Console.WriteLine("保存する鍵: " + Convert.ToHexStringLower(stored));

// ログインのとき: 打たれたパスワードから同じ手順で作り直して比べる
byte[] typed = Derive(args[0], salt);
bool same = CryptographicOperations.FixedTimeEquals(stored, typed);
Console.WriteLine("打った文字から作った鍵: " + Convert.ToHexStringLower(typed));
Console.WriteLine("ログインできるか: " + same);
