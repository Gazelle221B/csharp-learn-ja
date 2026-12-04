// C# 14 の extension ブロック: 拡張メソッドと「拡張プロパティ」を書ける
var title = "  c# 14 の新機能  ";
Console.WriteLine(title.IsBlank);
Console.WriteLine("   ".IsBlank);
Console.WriteLine(title.Shout());

// 拡張プロパティは読み取り専用の値として使える
var text = "one two  three";
Console.WriteLine(text.WordCount);

static class StringExtensions
{
    // extension(受け手の型 名前) { メンバー } の形で書く
    extension(string s)
    {
        // 拡張プロパティ
        public bool IsBlank => string.IsNullOrWhiteSpace(s);

        public int WordCount
        {
            get
            {
                int count = 0;
                foreach (string word in s.Split(' '))
                {
                    if (word != "") count++;
                }
                return count;
            }
        }

        // 拡張メソッド。this 引数の代わりに、ブロックの s を使う
        public string Shout() => s.ToUpper() + "!";
    }
}
