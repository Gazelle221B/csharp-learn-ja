int weight = 2300; // 荷物の重さ(グラム)

// TODO: switch 式で送料を決める(関係パターンを使う)
//   500 g 以下: 200 円 / 1000 g 以下: 400 円 / 3000 g 以下: 700 円
//   3000 g を超える: 1200 円
int fee = 0;

Console.WriteLine($"{weight} g の送料は {fee} 円");
