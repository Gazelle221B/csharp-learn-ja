// エスケープシーケンス: \ から始まる特別な文字
Console.WriteLine("1 行目\n2 行目");
Console.WriteLine("A\tB\tC");
Console.WriteLine("彼は\"はい\"と言った");
Console.WriteLine("パス: C:\\Users\\taro");

// 逐語的文字列 @"": \ をそのまま書ける。" は "" と重ねる
Console.WriteLine(@"パス: C:\Users\taro");
Console.WriteLine(@"彼は""はい""と言った");

// 生文字列リテラル """: 引用符も \ もそのまま書ける
string json = """
    {
      "name": "taro",
      "path": "C:\Users"
    }
    """;
Console.WriteLine(json);
