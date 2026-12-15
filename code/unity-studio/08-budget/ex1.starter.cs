// 会場全体で同時に 300 枚まで
Show(3, 2);
Show(3, 4);
Show(5, 3);

void Show(int places, int seconds)
{
    // TODO: 1 か所の持ち分を求め、寿命で割る
    int rate = 0;
    Console.WriteLine($"{places} か所、寿命 {seconds} 秒: 毎秒 {rate} 枚まで");
}
