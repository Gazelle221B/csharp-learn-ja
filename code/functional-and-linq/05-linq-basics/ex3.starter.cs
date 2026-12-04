Order[] orders =
[
    new("A-1", 1200), new("A-2", 300), new("A-3", 4500),
    new("A-4", 800), new("A-5", 2600), new("A-6", 150),
];

// TODO: 1000 円以上の注文を金額の高い順に並べ、上位 2 件の番号を 1 行ずつ表示する
// TODO: 1000 円以上の注文の合計金額を「合計: 8300」の形で表示する

record Order(string Id, int Amount);
