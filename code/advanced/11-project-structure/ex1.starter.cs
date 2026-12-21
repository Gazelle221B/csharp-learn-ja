#define TRIAL

// 確かめる側(書き換えない)。1 行目を消すと、製品版になる
Order(1);
Order(3);
Order(4);
Order(10);

static void Order(int count)
{
    // TODO: TRIAL があるときは「お試し版」、ないときは「製品版」を先頭に付ける
    // TODO: お試し版で 4 個以上なら、「受け付け」ではなく「3 個まで」と表示する
    Console.WriteLine($"{count} 個: 受け付け");
}
