foreach (string text in new[] { "([])", "([)]", ")", "([" })
{
    var need = new Stack<char>();
    bool ok = true;
    foreach (char c in text)
    {
        if (c == '(') need.Push(')');
        else if (c == '[') need.Push(']');
        else if (!need.TryPop(out char close) || c != close)
        {
            ok = false;
            break;
        }
    }
    Console.WriteLine($"{text} {ok && need.Count == 0}");
}
