int age = 70;
int fare;

if (age <= 5)
{
    fare = 0;
}
else if (age <= 12)
{
    fare = 500;
}
else if (age <= 64)
{
    fare = 1000;
}
else
{
    fare = 700;
}

Console.WriteLine($"{age} 歳の料金は {fare} 円");
