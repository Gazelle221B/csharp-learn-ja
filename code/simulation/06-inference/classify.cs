decimal limit = 1.0m;
(decimal Red, decimal Blue)[] cards =
[
    (0.8m, 0.4m), (0.6m, 0.3m), (0.4m, 0.5m)
];
foreach (var card in cards)
{
    decimal score = 2 * card.Red - card.Blue + 0.1m;
    string label = score >= limit ? "夕焼け" : "その他";
    Console.WriteLine(FormattableString.Invariant($"{score} → {label}"));
}
