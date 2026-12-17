Toys.Ball rubber = new Toys.Ball("ゴム");          // おもちゃ
Sports.Ball leather = new Sports.Ball("革");       // 試合用
Toys.Ball sponge = new Toys.Ball("スポンジ");      // おもちゃ
Sports.Ball match = new Sports.Ball("合成皮革");   // 試合用

Console.WriteLine(rubber.Play());
Console.WriteLine(leather.Play());
Console.WriteLine(sponge.Play());
Console.WriteLine(match.Play());

namespace Toys
{
    class Ball(string material)
    {
        public string Play() => $"{material}のボールを転がす";
    }
}

namespace Sports
{
    class Ball(string material)
    {
        public string Play() => $"{material}のボールをける";
    }
}
