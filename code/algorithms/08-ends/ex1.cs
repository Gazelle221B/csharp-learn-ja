foreach (string text in new[] { "[()]", "([)]", "[])", "((" })
{
    var need = new Stack<char>();
    int error = -1;
    for (int i = 0; i < text.Length; i++)
    {
        char c = text[i];
        if (c == '(') need.Push(')');
        else if (c == '[') need.Push(']');
        else if (!need.TryPop(out char close) || c != close)
        {
            error = i;
            break;
        }
    }
    if (error == -1 && need.Count > 0) error = text.Length;
    Console.WriteLine($"{text} {error}");
}
