int weight = 300; // 荷物の重さ(グラム)

// TODO 1: switch 式で送料を決める(関係パターンを使う)
//   500 g 以下: 200 円 / 1000 g 以下: 400 円 / 3000 g 以下: 700 円
//   3000 g を超える: 1200 円
int fee = 0;

Console.WriteLine($"{weight} g の送料は {fee} 円");

weight = 500;
fee = 0; // TODO 2: 同じ switch 式を写す
Console.WriteLine($"{weight} g の送料は {fee} 円");

weight = 750;
fee = 0; // TODO 3: 同じ switch 式を写す
Console.WriteLine($"{weight} g の送料は {fee} 円");

weight = 1000;
fee = 0; // TODO 4: 同じ switch 式を写す
Console.WriteLine($"{weight} g の送料は {fee} 円");

weight = 2000;
fee = 0; // TODO 5: 同じ switch 式を写す
Console.WriteLine($"{weight} g の送料は {fee} 円");

weight = 3000;
fee = 0; // TODO 6: 同じ switch 式を写す
Console.WriteLine($"{weight} g の送料は {fee} 円");

weight = 3500;
fee = 0; // TODO 7: 同じ switch 式を写す
Console.WriteLine($"{weight} g の送料は {fee} 円");
