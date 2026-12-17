int age = 64;
int fare = 0;

// TODO 1: 年齢に応じて fare に料金を代入する
//   5 歳以下: 0 円 / 6〜12 歳: 500 円 / 13〜64 歳: 1000 円 / 65 歳以上: 700 円
//   (else if を使う)

Console.WriteLine($"{age} 歳の料金は {fare} 円");

// 2 人目: 同じ変数に次の年齢を入れて、もう一度調べる
//   fare には、前の人の料金が入ったまま
age = 70;

// TODO 2: TODO 1 で書いた分岐を、ここにそのまま写す

Console.WriteLine($"{age} 歳の料金は {fare} 円");

// 3 人目: ここでも、前の人の料金が入ったまま
age = 5;

// TODO 3: 同じ分岐を、ここにも写す

Console.WriteLine($"{age} 歳の料金は {fare} 円");

// 4 人目: ここでも、前の人の料金が入ったまま
age = 12;

// TODO 4: 同じ分岐を、ここにも写す

Console.WriteLine($"{age} 歳の料金は {fare} 円");

// 5 人目: ここでも、前の人の料金が入ったまま
age = 3;

// TODO 5: 同じ分岐を、ここにも写す

Console.WriteLine($"{age} 歳の料金は {fare} 円");

// 6 人目: ここでも、前の人の料金が入ったまま
age = 10;

// TODO 6: 同じ分岐を、ここにも写す

Console.WriteLine($"{age} 歳の料金は {fare} 円");

// 7 人目: ここでも、前の人の料金が入ったまま
age = 30;

// TODO 7: 同じ分岐を、ここにも写す

Console.WriteLine($"{age} 歳の料金は {fare} 円");
