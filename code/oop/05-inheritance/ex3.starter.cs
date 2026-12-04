Hero hero = new Hero(50);
hero.Show();
hero.Heal(30);
hero.Show();
hero.Heal(30);
hero.Show();

class Character
{
    protected int hp;
    protected const int MaxHp = 100;

    public Character(int hp)
    {
        this.hp = hp;
    }

    public void Show()
    {
        Console.WriteLine($"HP: {hp}");
    }
}

class Hero : Character
{
    public Hero(int hp) : base(hp)
    {
    }

    // TODO: hp を amount だけ回復する。ただし MaxHp を超えないようにする
    //       (Math.Min を使うと簡単)
    public void Heal(int amount)
    {
    }
}
