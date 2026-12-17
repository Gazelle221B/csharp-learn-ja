int money = 0;
int days = 0;

while (money < 1000)
{
    money += 250;
    days++;
}

Console.WriteLine($"{days} 日で {money} 円");
