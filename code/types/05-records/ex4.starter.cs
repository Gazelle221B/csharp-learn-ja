List<Card> hand =
[
    new("ハート", 3),
    new("ハート", 5),
    new("スペード", 3),
    new("ハート", 3),
];

Show(new Card("ハート", 3));
Show(new Card("ハート", 5));
Show(new Card("スペード", 3));
Show(new Card("スペード", 5));

void Show(Card target)
{
    Console.WriteLine($"{target.Suit}の {target.Number}: {CountSame(target)} 枚");
}

int CountSame(Card target)
{
    int count = 0;
    foreach (Card card in hand)
    {
        // TODO: 同じオブジェクトかではなく、同じ中身かで比べる
        if (ReferenceEquals(card, target))
        {
            count++;
        }
    }
    return count;
}

record Card(string Suit, int Number);
