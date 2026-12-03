// 文字列は不変: メソッドは元の文字列を変えず、新しい文字列を返す
string s = "hello";
s.ToUpper();                    // 結果を受け取っていないので、何も変わらない
Console.WriteLine(s);

s = s.ToUpper();                // 受け取って代入し直す
Console.WriteLine(s);

// 文字列は char の並び。添字 [ ] で 1 文字を読める(0 から数える)
string word = "dotnet";
char first = word[0];
char last = word[word.Length - 1];
Console.WriteLine($"{first} {last}");

foreach (char c in "abc")
{
    Console.WriteLine(c + 1);   // char に整数を足すと整数(文字コード)になる
}
