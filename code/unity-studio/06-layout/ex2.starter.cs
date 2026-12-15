Show("縦", 1000, 2000, new Area(0, 100, 1000, 1800));
Show("横", 2000, 1000, new Area(100, 50, 1800, 950));
Show("欠けなし", 1600, 900, new Area(0, 0, 1600, 900));

void Show(string name, int width, int height, Area safe)
{
    // TODO: safe の 4 つの端を、画面に対する割合(%)にする
    int left = 0;
    int right = 100;
    int bottom = 0;
    int top = 100;
    Console.WriteLine($"{name}: 横 {left}〜{right}%、縦 {bottom}〜{top}%");
}

int Percent(int part, int whole) => part * 100 / whole;

// X と Y は、画面の左下から測った点の数
record Area(int X, int Y, int Width, int Height);
