#define TRIAL
#define TABLET

// 上から順に調べ、最初に当てはまった所だけが残る
#if TRIAL && TABLET
string plan = "店のタブレットで試す";
#elif TRIAL
string plan = "家のパソコンで試す";
#else
string plan = "製品版で注文する";
#endif

// ここから下は、記号に関係なく残る
Console.WriteLine("この版の動き:");
Console.WriteLine(plan);
