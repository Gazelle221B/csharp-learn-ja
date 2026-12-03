// case の中で変数を宣言するときは、波かっこで囲むと他の case と名前が衝突しない。
string menu = "coffee";
int price;

switch (menu)
{
    case "coffee":
    {
        int basePrice = 300;
        price = basePrice + 50;
        break;
    }
    case "tea":
    {
        int basePrice = 250;
        price = basePrice;
        break;
    }
    default:
        price = 0;
        break;
}

Console.WriteLine($"{menu}: {price} 円");

// goto case で、別の case へ明示的に移ることもできる(あまり使わない)。
int level = 2;
switch (level)
{
    case 2:
        Console.WriteLine("レベル 2 の特典");
        goto case 1;
    case 1:
        Console.WriteLine("レベル 1 の特典");
        break;
}
