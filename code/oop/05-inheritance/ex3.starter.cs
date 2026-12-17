Hero hero = new Hero(50);
hero.Show();
hero.Heal(30);
hero.Show();
hero.Heal(30);      // 110 ではなく、上限の 100 で止まる
hero.Show();

Hero friend = new Hero(5);
friend.Heal(12);
friend.Show();
friend.Heal(int.MaxValue);      // とても大きな回復量でも、上限の 100 で止まる
friend.Show();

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

    public void Heal(int amount)
    {
        // TODO: hp を amount だけ増やす。ただし MaxHp で止める(amount は 0 以上)
    }
}
