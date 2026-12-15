// 高さ 40 cm の花瓶を、Position の y = 0(床)に置く
int height = 40;
int y = 0;

foreach (int percent in new[] { 0, 50, 100 })
{
    int bottom = y - height * percent / 100;
    Console.WriteLine($"基準点が下から {percent}%");
    Console.WriteLine($"  花瓶の底 {bottom} cm、足りない高さ {-bottom} cm");
}
