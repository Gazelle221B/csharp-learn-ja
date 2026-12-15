foreach (string text in new[] { "[()]", "([)]", "[])", "((" })
{
    var need = new Stack<char>();
    int error = -1;
    for (int i = 0; i < text.Length; i++)
    {
        char c = text[i];
        if (c == '(') need.Push(')');
        else if (c == '[') need.Push(']');
        // TODO: 閉じる文字を照合し、違った位置を記録して止める。
    }
    // TODO: 途中で失敗せず、閉じ忘れた場合を扱う。
    Console.WriteLine($"{text} {error}");
}
