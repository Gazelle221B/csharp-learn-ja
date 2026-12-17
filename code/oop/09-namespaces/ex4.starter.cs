// TODO: 試合用の 2 つを、Sports の Ball に直す
Toys.Ball rubber = new Toys.Ball("ゴム");          // おもちゃ
Toys.Ball leather = new Toys.Ball("革");           // 試合用
Toys.Ball sponge = new Toys.Ball("スポンジ");      // おもちゃ
Toys.Ball match = new Toys.Ball("合成皮革");       // 試合用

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
