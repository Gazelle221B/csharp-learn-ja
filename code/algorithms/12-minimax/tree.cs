int[] cards = [7, 5, 3, 11];
Console.WriteLine(Value(0, cards.Length, true));

int Value(int start, int count, bool first)
{
    if (count == 1)
        return cards[start];

    int half = count / 2;
    int left = Value(start, half, !first);
    int right = Value(start + half, half, !first);
    return first ? Math.Max(left, right) : Math.Min(left, right);
}
