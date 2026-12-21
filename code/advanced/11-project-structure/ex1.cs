#define TRIAL

// 確かめる側(書き換えない)。1 行目を消すと、製品版になる
Order(1);
Order(3);
Order(4);
Order(10);

static void Order(int count)
{
#if TRIAL
    string edition = "お試し版";
    bool tooMany = count > 3;
#else
    string edition = "製品版";
    bool tooMany = false;
#endif
    if (tooMany)
    {
        Console.WriteLine($"{edition} {count} 個: 3 個まで");
        return;
    }
    Console.WriteLine($"{edition} {count} 個: 受け付け");
}
