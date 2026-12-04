// プライマリコンストラクター: クラス名の直後にパラメーターを書く
Player hero = new Player("勇者", 30);
hero.Hit(12);
hero.Hit(25);
hero.Show();

class Player(string name, int maxHp)
{
    // パラメーターは、フィールドの初期値に使える
    int hp = maxHp;

    // メソッドの中から、パラメーターを直接読める
    public void Hit(int damage)
    {
        hp -= damage;
        if (hp < 0)
        {
            hp = 0;
        }
        Console.WriteLine($"{name} は {damage} のダメージ");
    }

    public void Show()
    {
        Console.WriteLine($"{name}: HP {hp}");
    }
}
