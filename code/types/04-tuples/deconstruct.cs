// 自分の型でも、Deconstruct メソッドを用意すれば分解できる。
var rect = new Rect(3, 4);
var (w, h) = rect;
Console.WriteLine($"幅={w}, 高さ={h}");

var (width, height, area) = rect;   // オーバーロードも可能
Console.WriteLine($"面積={area}");

// record は位置指定の要素について、Deconstruct が自動で作られる。
var user = new User("Chika", 28);
var (userName, userAge) = user;
Console.WriteLine($"{userName} ({userAge})");

class Rect(int width, int height)
{
    public int Width { get; } = width;
    public int Height { get; } = height;

    // out 引数で、分解される値を返す。
    public void Deconstruct(out int w, out int h)
    {
        w = Width;
        h = Height;
    }

    public void Deconstruct(out int w, out int h, out int area)
    {
        w = Width;
        h = Height;
        area = Width * Height;
    }
}

record User(string Name, int Age);
