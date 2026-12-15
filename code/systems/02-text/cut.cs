using System.Text;

byte[] bytes = Encoding.UTF8.GetBytes("ねこ🍣");   // 3 + 3 + 4 バイト
int[] limits = [10, 8, 5];
foreach (int limit in limits)
{
    string naive = Encoding.UTF8.GetString(bytes, 0, limit);

    // 続きのバイトは 10 で始まる。その間は 1 つずつ手前へ戻る
    int safe = limit;
    while (safe > 0 && safe < bytes.Length
        && (bytes[safe] & 0b1100_0000) == 0b1000_0000)
    {
        safe--;
    }
    string kept = Encoding.UTF8.GetString(bytes, 0, safe);
    Console.WriteLine($"{limit,2} バイト: 「{naive}」 → 「{kept}」");
}
