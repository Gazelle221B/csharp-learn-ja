string text = "  Hello, C# World  ";

Console.WriteLine(text.Length);                 // 文字数(空白も数える)
string trimmed = text.Trim();                   // 前後の空白を除く
Console.WriteLine($"[{trimmed}]");
Console.WriteLine(trimmed.ToUpper());
Console.WriteLine(trimmed.ToLower());
Console.WriteLine(trimmed.Substring(7, 2));     // 7 文字目から 2 文字
Console.WriteLine(trimmed.Contains("World"));
Console.WriteLine(trimmed.StartsWith("Hello"));
Console.WriteLine(trimmed.IndexOf("C#"));       // 見つからなければ -1
Console.WriteLine(trimmed.Replace("World", "dotnet"));

// Split: 区切り文字で分割して文字列の配列にする
string csv = "りんご,みかん,ぶどう";
string[] parts = csv.Split(',');
Console.WriteLine(parts.Length);
Console.WriteLine(parts[1]);

// string.Join: 配列を区切り文字でつなぐ
Console.WriteLine(string.Join(" / ", parts));
