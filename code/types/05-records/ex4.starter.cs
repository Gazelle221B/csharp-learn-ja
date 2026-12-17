List<Card> hand =
[
    new("ハート", 3),
    new("ハート", 5),
    new("スペード", 3),
    new("ハート", 3),
];

// 探す札の絵柄は、長い文字列から切り出して、新しく作る
string suits = "ハートスペード";
string heart = suits.Substring(0, 3);
string spade = suits.Substring(3, 4);

Show(new Card(heart, 3));
Show(new Card(heart, 5));
Show(new Card(spade, 3));
Show(new Card(spade, 5));
Show(new Card(hand[0].Suit, 3));   // 絵柄は、手札の 1 枚目と同じ文字列を使う
Show(hand[0]);                     // 新しく作らず、手札の 1 枚目そのものを渡す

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
